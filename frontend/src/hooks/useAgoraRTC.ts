"use client";

import type { IAgoraRTCClient, IAgoraRTCRemoteUser, ILocalAudioTrack, ILocalVideoTrack } from "agora-rtc-sdk-ng";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────
const TARGET_SR = 16000;
const CHUNK_SAMPLES = 320; // 20 ms at 16 kHz

// ─── Types ────────────────────────────────────────────────────────────────────
interface AgoraSession {
  appId: string;
  channel: string;
  token: string | null;
  uid: number | null;
  playbackVolume?: number;
  strictReachyDevices?: boolean;
  deviceKeywords?: string[];
}

// ─── Utilities (pure, no React deps) ─────────────────────────────────────────
function decodeStreamMessage(data: unknown): string {
  try {
    if (typeof data === "string") return data;
    if (data instanceof Uint8Array) return new TextDecoder().decode(data);
    if (data instanceof ArrayBuffer)
      return new TextDecoder().decode(new Uint8Array(data));
    if (ArrayBuffer.isView(data))
      return new TextDecoder().decode(
        new Uint8Array((data as ArrayBufferView).buffer)
      );
    return String(data);
  } catch (err) {
    return `[decode-error] ${(err as Error).message}`;
  }
}

function decodePackedDatastreamText(rawText: string): Record<string, unknown> | null {
  const text = String(rawText ?? "");
  const parts = text.split("|");
  if (parts.length < 4) return null;
  const b64Payload = parts[parts.length - 1];
  try {
    const jsonText = atob(b64Payload);
    return JSON.parse(jsonText) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function parseStreamMessageArgs(args: unknown[]): {
  uid: unknown;
  streamId: number;
  data: unknown;
} {
  if (args.length === 1 && typeof args[0] === "object" && args[0] !== null) {
    const evt = args[0] as Record<string, unknown>;
    return {
      uid: evt.uid ?? "unknown",
      streamId: (evt.streamId ?? evt.stream_id ?? -1) as number,
      data: evt.data ?? evt.payload ?? evt.message ?? "",
    };
  }
  if (args.length >= 3) return { uid: args[0], streamId: args[1] as number, data: args[2] };
  if (args.length === 2) return { uid: args[0], streamId: -1, data: args[1] };
  return { uid: "unknown", streamId: -1, data: "" };
}

function matchesKeywords(label: string, keywords: string[]): boolean {
  const lc = (label ?? "").toLowerCase();
  return keywords.some((k) => lc.includes(k.toLowerCase()));
}

function int16ToBase64(samples: Int16Array): string {
  const bytes = new Uint8Array(samples.buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function concatFloat32(a: Float32Array, b: Float32Array): Float32Array {
  if (a.length === 0) return b;
  if (b.length === 0) return a;
  const out = new Float32Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out;
}

function concatInt16(a: Int16Array, b: Int16Array): Int16Array {
  if (a.length === 0) return b as Int16Array;
  if (b.length === 0) return a as Int16Array;
  const out = new Int16Array(a.length + b.length);
  out.set(a, 0);
  out.set(b, a.length);
  return out as Int16Array;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAgoraRTC() {
  const [status, setStatusState] = useState("Initializing...");
  const [logs, setLogs] = useState<string[]>([]);
  const [connected, setConnected] = useState(false);

  // Mutable refs — mirrors original module-level vars in app.js
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const localAudioTrackRef = useRef<ILocalAudioTrack | null>(null);
  const localVideoTrackRef = useRef<ILocalVideoTrack | null>(null);
  const selectedSpeakerRef = useRef<{ deviceId: string; label: string } | null>(null);
  const sessionRef = useRef<AgoraSession | null>(null);
  const heartbeatTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const leaveInProgressRef = useRef(false);
  // Prevents concurrent join attempts (e.g. React StrictMode double-invoke).
  const joiningRef = useRef(false);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  // Audio analysis refs
  const remoteAnalyserContextRef = useRef<AudioContext | null>(null);
  const remoteAudioSourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const remoteScriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const remoteMuteGainRef = useRef<GainNode | null>(null);
  const remotePlaybackVolumeRef = useRef(100);
  const remoteAudioSampleRateRef = useRef(24000);
  const resampleCarryRef = useRef(new Float32Array(0));
  const resamplePosRef = useRef(0);
  const pcm16CarryRef = useRef<Int16Array>(new Int16Array(0));

  // ── Logging ────────────────────────────────────────────────────────────────
  const log = useCallback((message: string, extra: unknown = null) => {
    const line = `[${new Date().toISOString()}] ${message}`;
    setLogs((prev) => [
      ...prev,
      line,
      ...(extra != null ? [JSON.stringify(extra, null, 2)] : []),
    ]);
  }, []);

  const setStatus = useCallback(
    (text: string) => {
      setStatusState(text);
      log(text);
    },
    [log]
  );

  // ── API helpers ────────────────────────────────────────────────────────────
  const fetchSession = useCallback(async (): Promise<AgoraSession> => {
    const res = await fetch("/api/agora/session");
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Failed to fetch /api/agora/session: ${res.status} ${text}`);
    }
    return res.json();
  }, []);

  const postStartAgent = useCallback(async () => {
    const res = await fetch("/api/agora/agent/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Failed to start agent: ${res.status} ${text}`);
    }
    const data = await res.json();
    if (!data.ok) throw new Error(data.error ?? "Failed to start agent");
    return data;
  }, []);

  const postSessionState = useCallback(async (active: boolean) => {
    try {
      await fetch("/api/motion/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !!active }),
        keepalive: true,
      });
    } catch {
      // best effort
    }
  }, []);

  const postAudioChunk = useCallback(async (pcmB64: string, level = 0) => {
    try {
      await fetch("/api/motion/audio-chunk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pcm_b64: pcmB64, level, sample_rate: TARGET_SR }),
        keepalive: true,
      });
    } catch {
      // best effort
    }
  }, []);

  const postDatastreamMessage = useCallback(
    async (payload: Record<string, unknown>) => {
      try {
        await fetch("/api/datastream/message", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true,
        });
      } catch {
        // best effort
      }
    },
    []
  );

  // ── Audio resampling ───────────────────────────────────────────────────────
  const resampleToTarget = useCallback(
    (input: Float32Array, inputRate: number): Float32Array => {
      if (!input || input.length === 0) return new Float32Array(0);
      if (inputRate <= 0) return input;

      const data = concatFloat32(resampleCarryRef.current, input);
      if (inputRate === TARGET_SR) {
        resampleCarryRef.current = new Float32Array(0);
        resamplePosRef.current = 0;
        return data;
      }

      const step = inputRate / TARGET_SR;
      const out: number[] = [];
      let pos = resamplePosRef.current;
      while (pos + 1 < data.length) {
        const i0 = Math.floor(pos);
        const frac = pos - i0;
        out.push(data[i0] + (data[i0 + 1] - data[i0]) * frac);
        pos += step;
      }

      const keepFrom = Math.max(0, Math.floor(pos) - 1);
      resampleCarryRef.current = data.slice(keepFrom);
      resamplePosRef.current = pos - keepFrom;
      return Float32Array.from(out);
    },
    []
  );

  // ── Remote audio analysis ──────────────────────────────────────────────────
  const stopRemoteAudioAnalysis = useCallback(() => {
    if (remoteScriptProcessorRef.current) {
      try { remoteScriptProcessorRef.current.disconnect(); } catch {}
      remoteScriptProcessorRef.current.onaudioprocess = null;
      remoteScriptProcessorRef.current = null;
    }
    if (remoteAudioSourceRef.current) {
      try { remoteAudioSourceRef.current.disconnect(); } catch {}
      remoteAudioSourceRef.current = null;
    }
    if (remoteMuteGainRef.current) {
      try { remoteMuteGainRef.current.disconnect(); } catch {}
      remoteMuteGainRef.current = null;
    }
    if (remoteAnalyserContextRef.current) {
      remoteAnalyserContextRef.current.close().catch(() => {});
      remoteAnalyserContextRef.current = null;
    }
    remoteAudioSampleRateRef.current = 24000;
    resampleCarryRef.current = new Float32Array(0);
    resamplePosRef.current = 0;
    pcm16CarryRef.current = new Int16Array(0);
  }, []);

  const startRemoteAudioAnalysis = useCallback(
    (audioTrack: { getMediaStreamTrack: () => MediaStreamTrack }) => {
      stopRemoteAudioAnalysis();
      if (!audioTrack?.getMediaStreamTrack) return;

      try {
        const mediaStreamTrack = audioTrack.getMediaStreamTrack();
        const stream = new MediaStream([mediaStreamTrack]);
        remoteAnalyserContextRef.current = new (
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        )();
        remoteAudioSampleRateRef.current =
          remoteAnalyserContextRef.current.sampleRate ?? 24000;
        remoteAudioSourceRef.current =
          remoteAnalyserContextRef.current.createMediaStreamSource(stream);
        remoteScriptProcessorRef.current =
          remoteAnalyserContextRef.current.createScriptProcessor(512, 1, 1);
        remoteMuteGainRef.current =
          remoteAnalyserContextRef.current.createGain();
        remoteMuteGainRef.current.gain.value = 0.0;

        if (remoteAnalyserContextRef.current.state === "suspended") {
          remoteAnalyserContextRef.current.resume().catch(() => {});
        }

        remoteAudioSourceRef.current.connect(remoteScriptProcessorRef.current);
        remoteScriptProcessorRef.current.connect(remoteMuteGainRef.current);
        remoteMuteGainRef.current.connect(
          remoteAnalyserContextRef.current.destination
        );

        remoteScriptProcessorRef.current.onaudioprocess = (event) => {
          const input = event.inputBuffer.getChannelData(0);
          if (!input || input.length === 0) return;
          const resampled = resampleToTarget(
            input,
            remoteAudioSampleRateRef.current
          );
          if (!resampled || resampled.length === 0) return;

          const pcm16 = new Int16Array(resampled.length);
          for (let i = 0; i < resampled.length; i++) {
            const s = resampled[i];
            pcm16[i] = Math.max(-32768, Math.min(32767, Math.round(s * 32767)));
          }
          pcm16CarryRef.current = concatInt16(pcm16CarryRef.current, pcm16);

          while (pcm16CarryRef.current.length >= CHUNK_SAMPLES) {
            const chunk = pcm16CarryRef.current.slice(0, CHUNK_SAMPLES);
            pcm16CarryRef.current = pcm16CarryRef.current.slice(CHUNK_SAMPLES);

            let sum = 0;
            for (let i = 0; i < chunk.length; i++) {
              const n = chunk[i] / 32767;
              sum += n * n;
            }
            const rms = Math.sqrt(sum / chunk.length);
            const level = Math.min(Math.max(rms * 4.0, 0), 1);
            postAudioChunk(int16ToBase64(chunk), level);
          }
        };
      } catch (err) {
        log(`Remote audio analysis init failed: ${(err as Error).message}`);
      }
    },
    [stopRemoteAudioAnalysis, resampleToTarget, postAudioChunk, log]
  );

  // ── Device selection ───────────────────────────────────────────────────────
  const pickReachyDevice = useCallback(
    (
      devices: { deviceId: string; label: string }[],
      keywords: string[],
      kind: string,
      strict: boolean
    ) => {
      const device = devices.find((d) => matchesKeywords(d.label, keywords));
      if (device) return device;
      if (!strict && devices.length > 0) {
        log(`Reachy ${kind} not found, fallback to first available device`, devices[0]);
        return devices[0];
      }
      throw new Error(`Reachy ${kind} device not found, strict mode blocks fallback.`);
    },
    [log]
  );

  // ── Leave ──────────────────────────────────────────────────────────────────
  const leave = useCallback(async () => {
    if (leaveInProgressRef.current) return;
    leaveInProgressRef.current = true;

    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }

    postSessionState(false);

    if (localAudioTrackRef.current) {
      localAudioTrackRef.current.stop();
      localAudioTrackRef.current.close();
      localAudioTrackRef.current = null;
    }

    if (localVideoTrackRef.current) {
      localVideoTrackRef.current.stop();
      localVideoTrackRef.current.close();
      localVideoTrackRef.current = null;
    }

    if (clientRef.current) {
      await clientRef.current.leave();
      clientRef.current.removeAllListeners();
      clientRef.current = null;
    }

    stopRemoteAudioAnalysis();
    setStatus("Left channel");
    setConnected(false);
    leaveInProgressRef.current = false;
  }, [postSessionState, stopRemoteAudioAnalysis, setStatus]);

  // ── Backend health check ───────────────────────────────────────────────────
  const checkBackendHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (!res.ok) throw new Error(`health status ${res.status}`);
    } catch {
      setStatus("Backend disconnected, leaving RTC...");
      await leave();
      window.close();
    }
  }, [setStatus, leave]);

  // ── Join ───────────────────────────────────────────────────────────────────
  const join = useCallback(async () => {
    if (clientRef.current || joiningRef.current) return;
    joiningRef.current = true;

    try {
    const AgoraRTC = (await import("agora-rtc-sdk-ng")).default;

    sessionRef.current = await fetchSession();
    const sess = sessionRef.current;
    remotePlaybackVolumeRef.current = Math.min(
      Math.max(Math.round((sess.playbackVolume ?? 1.0) * 100), 0),
      100
    );

    setStatus("Connecting...");

    clientRef.current = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    const client = clientRef.current;

    client.on("stream-message", async (...args: unknown[]) => {
      const { uid, streamId, data } = parseStreamMessageArgs(args);
      const text = decodeStreamMessage(data);
      let parsed: Record<string, unknown> | null = null;
      try { parsed = JSON.parse(text) as Record<string, unknown>; } catch {}
      const packed = decodePackedDatastreamText(text);
      const effective = packed ?? parsed;

      if (effective && effective.object === "message.user") {
        if (typeof effective.content === "string") {
          try { log("message.user", JSON.parse(effective.content)); }
          catch { log("message.user", effective.content); }
        } else {
          log("message.user", effective);
        }
      }

      await postDatastreamMessage({
        uid,
        streamId,
        text,
        json_data: effective ?? parsed,
        ts: Date.now(),
      });
    });

    client.on("user-published", async (user: IAgoraRTCRemoteUser, mediaType: "audio" | "video") => {
      await client.subscribe(user, mediaType);
      log(`Subscribed to remote ${mediaType}`, { uid: user.uid });

      if (mediaType === "audio" && user.audioTrack) {
        user.audioTrack.setVolume(remotePlaybackVolumeRef.current);
        if (selectedSpeakerRef.current?.deviceId) {
          await user.audioTrack.setPlaybackDevice(selectedSpeakerRef.current.deviceId);
        }
        startRemoteAudioAnalysis(user.audioTrack as unknown as { getMediaStreamTrack: () => MediaStreamTrack });
        user.audioTrack.play();
      }
      if (mediaType === "video") {
        log("Remote video subscribed but hidden from UI", { uid: user.uid });
      }
    });

    client.on("user-unpublished", (user: IAgoraRTCRemoteUser, mediaType: "audio" | "video") => {
      log(`Remote ${mediaType} unpublished`, { uid: user.uid });
      if (mediaType === "audio") stopRemoteAudioAnalysis();
    });

    // Prepare devices
    await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    const [mics, cams, speakers] = await Promise.all([
      AgoraRTC.getMicrophones(),
      AgoraRTC.getCameras(),
      AgoraRTC.getPlaybackDevices(),
    ]);
    log("Detected devices", { mics, cams, speakers });

    const strict = sess.strictReachyDevices !== false;
    const keywords = sess.deviceKeywords ?? ["Reachy", "USB", "Pollen"];

    const mic = pickReachyDevice(
      (mics as { deviceId: string; label: string }[]),
      keywords, "microphone", strict
    );
    const cam = pickReachyDevice(
      (cams as { deviceId: string; label: string }[]),
      keywords, "camera", strict
    );
    selectedSpeakerRef.current = pickReachyDevice(
      (speakers as { deviceId: string; label: string }[]),
      keywords, "speaker", strict
    );

    const [audioTrack, videoTrack] = await Promise.all([
      AgoraRTC.createMicrophoneAudioTrack({ microphoneId: mic.deviceId }),
      AgoraRTC.createCameraVideoTrack({ cameraId: cam.deviceId }),
    ]);
    localAudioTrackRef.current = audioTrack;
    localVideoTrackRef.current = videoTrack;

    if (videoContainerRef.current) {
      videoTrack.play(videoContainerRef.current);
    }
    log("Selected Reachy devices", {
      microphone: mic.label,
      camera: cam.label,
      speaker: selectedSpeakerRef.current?.label,
    });

    await client.join(sess.appId, sess.channel, sess.token ?? null, sess.uid ?? null);
    postSessionState(true);
    await postStartAgent();
    await client.publish([audioTrack, videoTrack]);
    setStatus(`Joined channel ${sess.channel} as uid ${sess.uid}`);
    setConnected(true);

    heartbeatTimerRef.current = setInterval(() => {
      checkBackendHealth();
    }, 1500);
    } finally {
      joiningRef.current = false;
    }
  }, [
    fetchSession,
    setStatus,
    postDatastreamMessage,
    postSessionState,
    postStartAgent,
    startRemoteAudioAnalysis,
    stopRemoteAudioAnalysis,
    pickReachyDevice,
    checkBackendHealth,
    log,
  ]);

  // ── Lifecycle ──────────────────────────────────────────────────────────────
  useEffect(() => {
    join().catch((err: Error) => {
      setStatus(`Auto-join failed: ${err.message}`);
      console.error(err);
    });

    const handleBeforeUnload = () => {
      postSessionState(false);
      stopRemoteAudioAnalysis();
      leave();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      leave();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { status, logs, connected, videoContainerRef, leave };
}
