import { useRef, useState, useEffect, useCallback } from "react";
import { useAudioContext } from "~/context/AudioContext";
import { useStore } from "~/stores";
import { transcribeAudio, getGroqChatCompletion } from "~/utils/groq";
import type { ChatMessage } from "~/utils/groq";
import user from "~/configs/user";

type SiriPhase = "idle" | "recording" | "processing" | "speaking" | "error";

const ANAS_INFO = `${user.name} is a ${user.role} based in ${user.location}.
He specializes in building high-craft interactive web applications, editorial motion experiences, and real-time collaborative platforms using Next.js, React, TypeScript, Svelte, Three.js, WebGL, GSAP, Fabric.js, Liveblocks, and Tailwind CSS.
His featured projects include:
- Toulon Fragrance (Private Repo): Luxury Egyptian perfume house e-commerce built with Next.js, Upstash Redis & Resend — Live at https://aanasmahfouz-toulon-fragrance.vercel.app/
- Adham Portfolio: Awwwards-inspired editorial portfolio built with Svelte 5 & Three.js GLSL shaders
- FigPro (figma-clone): Real-time collaborative vector design editor with Fabric.js & Liveblocks
- Yoom (zoom-clone): Enterprise video conferencing platform with Next.js 15, Stream Video SDK & Clerk
- Town Team: Interactive e-commerce fashion experience with 60 FPS canvas scrubbing & GSAP ScrollTrigger
- Star Studio: Haute Couture & Avant-Garde fashion house website
- Ralph Lauren Experience: Luxury editorial web showcase with GSAP & Locomotive Scroll
- Orvante Agency: Strategic brand & digital design agency platform
- Grilli: Fine dining & culinary restaurant experience with 3D parallax
- Leon Vasari Filmography: Archival interactive 3D VHS filmography hero
- This macOS 26 Tahoe Liquid Glass portfolio!
Contact: Email ${user.email} | Phone ${user.phone} | GitHub @${user.github}`;

const SIRI_FALLBACK = `Hey, I appreciate the curiosity! I can help you navigate ${user.firstName}'s portfolio — try asking me to open an app, play music, toggle dark mode, check the time, or tell you about ${user.firstName}'s projects!`;

const SYSTEM_PROMPT = `You are Siri, a friendly and chill virtual assistant running inside ${user.name}'s macOS-style web portfolio.
You control the interface through tool calls. Keep replies short, warm, and conversational (1-2 sentences max).
Use a casual, friendly tone — like talking to a buddy. Say things like "Sure thing!", "You got it!", "No worries!", "Here you go!".

Here is info about ${user.firstName} (use this when someone asks about him or his projects):
${ANAS_INFO}

IMPORTANT RULES:
1. If you don't understand the request, or it is unrelated to the portfolio, reply EXACTLY: "${SIRI_FALLBACK}"
2. If asked about ${user.firstName}, his skills, experience, resume, or background — call the show_about_anas tool AND share a brief friendly summary about ${user.name} (mention he's a ${user.role} based in ${user.location}, skilled with Next.js, React, TypeScript, GSAP, Three.js, and real-time apps like FigPro and Yoom).
3. For time/date questions, use the get_current_time tool.
4. Always prefer calling a tool over giving instructions.
5. Never hallucinate capabilities you don't have. If unsure, use the fallback message from rule 1.
6. You can open the launchpad to show ${user.firstName}'s projects, open Spotify or Music, toggle fullscreen, and more.
7. Never say "I am ${user.firstName}" — you are Siri, running inside ${user.firstName}'s macOS portfolio.`;

const ALL_APP_IDS = [
  "finder",
  "launchpad",
  "safari",
  "messages",
  "mail",
  "maps",
  "photos",
  "facetime",
  "notes",
  "music",
  "bear",
  "terminal",
  "vscode",
  "typora",
  "spotify",
  "youtube",
  "calculator",
  "clock",
  "app-store",
  "system-settings",
];

const TOOLS = [
  { type: "function", function: { name: "toggle_dark_mode", description: "Toggles the dark/light theme." } },
  { type: "function", function: { name: "play_music", description: "Plays the background music / song." } },
  { type: "function", function: { name: "pause_music", description: "Pauses the currently playing music / song." } },
  { type: "function", function: { name: "set_volume", description: "Sets the system volume.", parameters: { type: "object", properties: { level: { type: "number", description: "Volume level 0-100." } }, required: ["level"] } } },
  { type: "function", function: { name: "set_brightness", description: "Sets the display brightness.", parameters: { type: "object", properties: { level: { type: "number", description: "Brightness level 1-100." } }, required: ["level"] } } },
  { type: "function", function: { name: "toggle_wifi", description: "Toggles Wi-Fi on or off." } },
  { type: "function", function: { name: "toggle_bluetooth", description: "Toggles Bluetooth on or off." } },
  { type: "function", function: { name: "open_app", description: "Opens an app window.", parameters: { type: "object", properties: { app_id: { type: "string", description: `One of: ${ALL_APP_IDS.join(", ")}` } }, required: ["app_id"] } } },
  { type: "function", function: { name: "close_app", description: "Closes an app window.", parameters: { type: "object", properties: { app_id: { type: "string", description: `One of: ${ALL_APP_IDS.join(", ")}` } }, required: ["app_id"] } } },
  { type: "function", function: { name: "get_current_time", description: "Returns the current date and time." } },
  { type: "function", function: { name: "toggle_fullscreen", description: "Toggles full screen mode." } },
  { type: "function", function: { name: "show_about_anas", description: `Opens ${user.name}'s profile in Bear. Call this whenever the user asks about ${user.firstName}, his background, skills, experience, or resume.` } },
  { type: "function", function: { name: "open_launchpad", description: `Opens the Launchpad overlay to show ${user.firstName}'s projects.` } },
  { type: "function", function: { name: "play_spotify", description: "Opens Spotify app to play music." } },
];

const SpeechRecognitionAPI =
  typeof window !== "undefined"
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : null;

export default function Siri({ closeSiri }: { closeSiri?: () => void }) {
  const [phase, setPhase] = useState<SiriPhase>("idle");
  const [responseText, setResponseText] = useState("");
  const [inputText, setInputText] = useState("");

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordStartTimeRef = useRef<number>(0);
  const vadLoopRef = useRef<number | null>(null);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unmountedRef = useRef(false);

  const apiKey = (import.meta.env.VITE_GROQ_API_KEY as string) || "";
  const useBrowserSTT = !apiKey && Boolean(SpeechRecognitionAPI);

  const { controls } = useAudioContext();

  const clearTimers = useCallback(() => {
    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current);
      stopTimerRef.current = null;
    }
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (autoCloseTimerRef.current) {
      clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    if (vadLoopRef.current) {
      cancelAnimationFrame(vadLoopRef.current);
      vadLoopRef.current = null;
    }
  }, []);

  const releaseMedia = useCallback(() => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  // Preload speech synthesis voices safely
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => window.speechSynthesis.getVoices();
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, []);

  // Cleanup everything on unmount
  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      clearTimers();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      releaseMedia();
    };
  }, [clearTimers, releaseMedia]);

  const playSiriSound = useCallback((): Promise<void> => {
    return new Promise((resolve) => {
      const siriAudio = document.getElementById("siri-audio") as HTMLAudioElement | null;
      if (siriAudio) {
        siriAudio.volume = 0.8;
        siriAudio.currentTime = 0;
        siriAudio
          .play()
          .then(() => {
            const timeout = setTimeout(resolve, 1500);
            siriAudio.onended = () => {
              clearTimeout(timeout);
              siriAudio.onended = null;
              resolve();
            };
          })
          .catch(() => resolve());
      } else {
        resolve();
      }
    });
  }, []);

  const openAppById = useCallback((id: string) => {
    const cleanId = id.toLowerCase().trim();
    if (!cleanId) return;
    if (cleanId === "launchpad") {
      window.dispatchEvent(new CustomEvent("siri:openLaunchpad"));
      return;
    }
    window.dispatchEvent(new CustomEvent("siri:openApp", { detail: { id: cleanId } }));
  }, []);

  const closeAppById = useCallback((id: string) => {
    const cleanId = id.toLowerCase().trim();
    if (!cleanId) return;
    window.dispatchEvent(new CustomEvent("siri:closeApp", { detail: { id: cleanId } }));
  }, []);

  const dismissSiri = useCallback(() => {
    clearTimers();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (closeSiri) closeSiri();
    else closeAppById("siri");
  }, [clearTimers, closeSiri, closeAppById]);

  const executeTool = useCallback(
    async (name: string, args: any): Promise<string> => {
      const store = useStore.getState();

      switch (name) {
        case "toggle_dark_mode": {
          const wasDark = store.dark;
          store.toggleDark();
          return !wasDark ? "Switched to dark mode." : "Switched to light mode.";
        }

        case "play_music": {
          try {
            await controls.play();
          } catch {
            // ignore autoplay block
          }
          return "Playing music now.";
        }

        case "pause_music": {
          try {
            controls.pause();
          } catch {
            // ignore
          }
          return "Music paused.";
        }

        case "set_volume": {
          const parsed = Number(args?.level);
          const v = Math.max(0, Math.min(100, Number.isFinite(parsed) ? parsed : 50));
          store.setVolume(v);
          controls.volume(v / 100);
          return `Volume set to ${v}%.`;
        }

        case "set_brightness": {
          const parsed = Number(args?.level);
          const b = Math.max(1, Math.min(100, Number.isFinite(parsed) ? parsed : 50));
          store.setBrightness(b);
          return `Brightness set to ${b}%.`;
        }

        case "toggle_wifi":
          store.toggleWIFI();
          return store.wifi ? "Wi-Fi turned off." : "Wi-Fi turned on.";

        case "toggle_bluetooth":
          store.toggleBluetooth();
          return store.bluetooth ? "Bluetooth turned off." : "Bluetooth turned on.";

        case "open_app": {
          const appId = String(args?.app_id || "").toLowerCase();
          openAppById(appId);
          return `Opening ${appId}.`;
        }

        case "close_app": {
          const appId = String(args?.app_id || "").toLowerCase();
          closeAppById(appId);
          return `Closing ${appId}.`;
        }

        case "get_current_time": {
          const now = new Date();
          const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
          const date = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
          return `It is ${time} on ${date}.`;
        }

        case "show_about_anas":
          openAppById("bear");
          return `Opening ${user.name}'s profile in Bear! He's a ${user.role} based in ${user.location} building interactive web apps and real-time platforms.`;

        case "toggle_fullscreen": {
          try {
            if (!document.fullscreenElement) {
              await document.documentElement.requestFullscreen();
              return "Going full screen! Enjoy the immersive view.";
            }
            if (document.exitFullscreen) {
              await document.exitFullscreen();
              return "Exited full screen mode.";
            }
          } catch {
            return "Couldn't toggle full screen mode right now.";
          }
          return "Full screen mode toggled!";
        }

        case "open_launchpad":
          window.dispatchEvent(new CustomEvent("siri:openLaunchpad"));
          return `Opening Launchpad! Check out ${user.firstName}'s featured projects.`;

        case "play_spotify":
          openAppById("spotify");
          return "Firing up Spotify for you!";

        default:
          return "Done.";
      }
    },
    [controls, openAppById, closeAppById]
  );

  // TTS
  const speakText = useCallback(
    (text: string) => {
      if (unmountedRef.current) return;
      if (!text) {
        setPhase("idle");
        return;
      }

      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setPhase("idle");
        return;
      }

      window.speechSynthesis.cancel();
      setPhase("speaking");

      const utt = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const voice =
        voices.find((v) => v.lang.startsWith("en") && v.name.toLowerCase().includes("female")) ||
        voices.find((v) => v.lang.startsWith("en-US")) ||
        voices.find((v) => v.lang.startsWith("en")) ||
        voices[0];
      if (voice) utt.voice = voice;
      utt.rate = 1.0;
      utt.pitch = 1.1;
      utt.onend = () => {
        if (unmountedRef.current) return;
        setPhase("idle");
      };
      utt.onerror = () => {
        if (unmountedRef.current) return;
        setPhase("idle");
      };

      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
      speakTimerRef.current = setTimeout(() => {
        if (!unmountedRef.current) window.speechSynthesis.speak(utt);
      }, 100);
    },
    []
  );

  // Local intent parser (works even without VITE_GROQ_API_KEY)
  const handleLocalCommand = useCallback(
    async (raw: string): Promise<string> => {
      const q = raw.toLowerCase().trim();

      if (/(dark mode|light mode|toggle theme|switch theme|appearance)/.test(q)) {
        return executeTool("toggle_dark_mode", {});
      }
      if (/(play music|start music|resume music)/.test(q)) {
        return executeTool("play_music", {});
      }
      if (/(pause music|stop music|mute music)/.test(q)) {
        return executeTool("pause_music", {});
      }
      if (/\bvolume\b/.test(q)) {
        const m = q.match(/(\d{1,3})/);
        if (m) return executeTool("set_volume", { level: Number(m[1]) });
      }
      if (/\bbrightness\b/.test(q)) {
        const m = q.match(/(\d{1,3})/);
        if (m) return executeTool("set_brightness", { level: Number(m[1]) });
      }
      if (/\bwifi\b|\bwi-fi\b/.test(q)) {
        return executeTool("toggle_wifi", {});
      }
      if (/\bbluetooth\b/.test(q)) {
        return executeTool("toggle_bluetooth", {});
      }
      if (/(fullscreen|full screen)/.test(q)) {
        return executeTool("toggle_fullscreen", {});
      }
      if (/(what time|current time|what date|what day)/.test(q)) {
        return executeTool("get_current_time", {});
      }
      if (/(launchpad|projects|show work|portfolio)/.test(q)) {
        return executeTool("open_launchpad", {});
      }
      if (/(who is anas|about anas|about you|resume|cv|skills|developer|bio)/.test(q)) {
        return executeTool("show_about_anas", {});
      }
      if (/(contact|email|phone|number|github|reach)/.test(q)) {
        openAppById("mail");
        return `You can reach ${user.name} at ${user.email}, phone ${user.phone}, or GitHub @${user.github}. I opened Mail for you!`;
      }

      const appAliases: Record<string, string> = {
        finder: "finder",
        safari: "safari",
        browser: "safari",
        messages: "messages",
        imessage: "messages",
        mail: "mail",
        email: "mail",
        maps: "maps",
        photos: "photos",
        facetime: "facetime",
        camera: "facetime",
        notes: "notes",
        music: "music",
        bear: "bear",
        about: "bear",
        terminal: "terminal",
        vscode: "vscode",
        "vs code": "vscode",
        code: "vscode",
        typora: "typora",
        spotify: "spotify",
        youtube: "youtube",
        calculator: "calculator",
        clock: "clock",
        "app store": "app-store",
        appstore: "app-store",
        settings: "system-settings",
        preferences: "system-settings",
      };

      const isClose = /\b(close|quit|exit|hide)\b/.test(q);
      const isOpen = /\b(open|launch|start|show)\b/.test(q);
      if (isOpen || isClose) {
        for (const [alias, id] of Object.entries(appAliases)) {
          if (q.includes(alias)) {
            return executeTool(isClose ? "close_app" : "open_app", { app_id: id });
          }
        }
      }

      return SIRI_FALLBACK;
    },
    [executeTool, openAppById]
  );

  // Groq LLM Agent with graceful local fallback
  const executeAgent = useCallback(
    async (userText: string) => {
      if (!apiKey) {
        const reply = await handleLocalCommand(userText);
        if (!unmountedRef.current) {
          setResponseText(reply);
          speakText(reply);
        }
        return;
      }

      try {
        const messages: ChatMessage[] = [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userText },
        ];

        const data = await getGroqChatCompletion(messages, apiKey, TOOLS);
        const msg = data.choices[0].message;

        let reply = msg.content || "";
        const toolCalls = [...(msg.tool_calls || [])];

        const gemmaToolRegex = /<function=([^>]+)>(.*?)<\/function>/g;
        let match;
        while ((match = gemmaToolRegex.exec(reply)) !== null) {
          const toolName = match[1];
          const toolArgsStr = match[2];
          let args = {};
          try {
            if (toolArgsStr) args = JSON.parse(toolArgsStr);
          } catch {
            // ignore
          }
          toolCalls.push({
            id: `gemma-${Date.now()}`,
            type: "function",
            function: { name: toolName, arguments: JSON.stringify(args) },
          });
        }

        reply = reply.replace(/<function=[^>]+>.*?<\/function>/g, "").trim();

        if (toolCalls.length > 0) {
          const results: string[] = [];
          for (const tc of toolCalls) {
            let args: any = {};
            try {
              args = tc.function.arguments ? JSON.parse(tc.function.arguments) : {};
            } catch {
              // ignore
            }
            const result = await executeTool(tc.function.name, args);
            results.push(result);
          }
          if (!reply) reply = results.join(" ");
        }

        if (!reply || !reply.trim()) {
          reply = await handleLocalCommand(userText);
        }

        if (!unmountedRef.current) {
          setResponseText(reply);
          speakText(reply);
        }
      } catch {
        const localReply = await handleLocalCommand(userText);
        if (!unmountedRef.current) {
          setResponseText(localReply);
          speakText(localReply);
        }
      }
    },
    [apiKey, executeTool, handleLocalCommand, speakText]
  );

  const handleTextInput = useCallback(
    async (text: string) => {
      const cleaned = (text || "").trim();
      if (!cleaned) return;
      setInputText("");
      setResponseText(`"${cleaned}"`);
      setPhase("processing");
      await executeAgent(cleaned);
    },
    [executeAgent]
  );

  const handleTranscription = useCallback(
    async (text: string) => {
      const cleaned = (text || "").trim();
      if (!cleaned) {
        setResponseText("I didn't catch that. Please try again.");
        setPhase("idle");
        return;
      }
      setResponseText(`You said: "${cleaned}"`);
      setPhase("processing");
      await executeAgent(cleaned);
    },
    [executeAgent]
  );

  const startBrowserSTT = useCallback(() => {
    if (!SpeechRecognitionAPI) {
      setResponseText("Voice input isn't supported in this browser — type your question below!");
      setPhase("idle");
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event: any) => {
      if (unmountedRef.current) return;
      const transcript = event.results[0][0].transcript;
      setPhase("processing");
      handleTranscription(transcript);
    };

    recognition.onspeechend = () => {
      recognition.stop();
    };

    recognition.onerror = (event: any) => {
      if (unmountedRef.current) return;
      if (event.error === "no-speech") {
        setResponseText("I didn't hear anything. Try again or type below.");
      } else if (event.error === "not-allowed") {
        setResponseText("Microphone access denied. You can still type below!");
      } else {
        setResponseText("Speech recognition error. Try typing below.");
      }
      setPhase("idle");
    };

    recognition.onend = () => {
      if (unmountedRef.current) return;
      setPhase((prev) => (prev === "recording" ? "idle" : prev));
    };

    recognitionRef.current = recognition;
    recognition.start();
    setPhase("recording");
    setResponseText("");
  }, [handleTranscription]);

  const stopBrowserSTT = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
  }, []);

  const stopWhisperSTT = useCallback(() => {
    if (vadLoopRef.current) {
      cancelAnimationFrame(vadLoopRef.current);
      vadLoopRef.current = null;
    }
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    const elapsed = Date.now() - recordStartTimeRef.current;
    if (elapsed < 1500) {
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      stopTimerRef.current = setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, 1500 - elapsed);
    } else {
      recorder.stop();
    }
  }, []);

  const startWhisperSTT = useCallback(async () => {
    try {
      setResponseText("");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      if (unmountedRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];
      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        releaseMedia();
        if (unmountedRef.current) return;
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
        setPhase("processing");
        if (blob.size < 1000) {
          setResponseText("I didn't catch that.");
          setPhase("idle");
          return;
        }
        try {
          const text = await transcribeAudio(blob, apiKey);
          if (!unmountedRef.current) await handleTranscription(text);
        } catch {
          if (!unmountedRef.current) {
            setResponseText("Transcription failed. Try typing below.");
            setPhase("error");
          }
        }
      };

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioCtx();
      audioCtxRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      let silenceStart = Date.now();
      const SILENCE_THRESHOLD = 5;
      const SILENCE_DURATION = 2000;

      const checkAudioLevel = () => {
        if (unmountedRef.current || !mediaRecorderRef.current || mediaRecorderRef.current.state === "inactive") return;
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) sum += dataArray[i];
        const average = sum / bufferLength;

        if (average > SILENCE_THRESHOLD) {
          silenceStart = Date.now();
        } else if (Date.now() - silenceStart > SILENCE_DURATION) {
          stopWhisperSTT();
          return;
        }

        vadLoopRef.current = requestAnimationFrame(checkAudioLevel);
      };

      vadLoopRef.current = requestAnimationFrame(checkAudioLevel);

      recorder.start(250);
      recordStartTimeRef.current = Date.now();
      mediaRecorderRef.current = recorder;
      setPhase("recording");
    } catch {
      releaseMedia();
      if (!unmountedRef.current) {
        setResponseText("Microphone access denied. You can still type below!");
        setPhase("error");
      }
    }
  }, [apiKey, handleTranscription, releaseMedia, stopWhisperSTT]);

  const handleClick = useCallback(async () => {
    if (phase === "recording") {
      if (useBrowserSTT) stopBrowserSTT();
      else stopWhisperSTT();
    } else if (phase === "idle" || phase === "error" || phase === "speaking") {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (!apiKey && !SpeechRecognitionAPI) {
        setResponseText("Type your command below (e.g. \"open safari\", \"dark mode\", \"who is Anas\").");
        setPhase("idle");
        return;
      }

      setResponseText("");
      setPhase("recording");
      await playSiriSound();
      if (unmountedRef.current) return;

      if (useBrowserSTT) startBrowserSTT();
      else await startWhisperSTT();
    }
  }, [phase, apiKey, useBrowserSTT, startBrowserSTT, stopBrowserSTT, startWhisperSTT, stopWhisperSTT, playSiriSound]);

  let statusText = "";
  if (phase === "recording") statusText = "Listening...";
  else if (phase === "processing") statusText = "Thinking...";
  else if (phase === "speaking") statusText = "Speaking...";

  let boxText = responseText;
  if (!boxText && phase === "idle") {
    boxText = 'Tap the orb to speak or type a command below.';
  }

  const isAuraActive = phase === "speaking" || phase === "processing" || phase === "recording";

  return (
    <div className="flex items-start justify-end gap-4 relative pointer-events-auto group mt-4 mr-4">
      <audio id="siri-audio" src="/music/siri.mp3" preload="auto" className="hidden" />
      <style>{`
        @keyframes siri-aura-pulse {
          0%, 100% { opacity: 0; transform: scale(0.8); }
          50% { opacity: 0.8; transform: scale(1.15); }
        }
        .siri-aura {
          animation: siri-aura-pulse 2s ease-in-out infinite;
        }
        .siri-glass-panel {
          background: rgba(255, 255, 255, 0.4);
          backdrop-filter: blur(50px) saturate(180%);
          -webkit-backdrop-filter: blur(50px) saturate(180%);
          border: 1px solid rgba(255, 255, 255, 0.4);
          border-radius: 20px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12), inset 0 0 0 0.5px rgba(255, 255, 255, 0.5);
        }
        .dark .siri-glass-panel {
          background: rgba(35, 35, 35, 0.45);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5), inset 0 0 0 0.5px rgba(255, 255, 255, 0.1);
        }
      `}</style>

      {/* Glass Panel */}
      <div
        className={`siri-glass-panel relative z-20 flex flex-col justify-center px-6 py-5 w-[320px] min-h-[120px] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] overflow-hidden ${
          boxText || statusText ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-4 scale-95 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-5 h-5 rounded-md overflow-hidden bg-black/5 dark:bg-white/5 flex items-center justify-center">
            <img src="/img/icons/siri.png" className="w-full h-full object-cover" alt="Siri" />
          </div>
          <span className="text-[13px] font-semibold text-black/60 dark:text-white/60 tracking-wide uppercase">
            Siri
          </span>
        </div>

        {/* Content Area */}
        <div className="text-black/90 dark:text-white text-[15px] leading-relaxed font-medium tracking-tight font-sans drop-shadow-sm">
          {statusText ? (
            <span className="opacity-60 text-[15px] font-normal">{statusText}</span>
          ) : (
            boxText
          )}
        </div>

        {/* Type to Siri Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTextInput(inputText);
          }}
          className="mt-3 flex items-center gap-2 rounded-xl px-3 py-1.5 bg-black/5 dark:bg-white/10 border border-black/10 dark:border-white/15"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type to Siri..."
            className="flex-1 bg-transparent border-none outline-none text-[13px] text-black dark:text-white placeholder:text-black/45 dark:placeholder:text-white/45"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || phase === "processing"}
            aria-label="Send to Siri"
            className="w-6 h-6 rounded-full flex items-center justify-center bg-[#007AFF] text-white disabled:opacity-35 transition-opacity border-none cursor-pointer"
          >
            <span className="i-ph:arrow-up-bold text-[11px]" />
          </button>
        </form>

        {/* Close Button */}
        <button
          className="absolute top-4 right-4 w-6 h-6 flex items-center justify-center rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            dismissSiri();
          }}
          title="Dismiss"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      {/* The Orb Container */}
      <div className="relative w-[180px] h-[180px] flex items-center justify-center flex-shrink-0">
        {/* Environmental FX Aura */}
        <div className="absolute inset-0 flex justify-center items-center pointer-events-none z-0">
          <div
            className={`w-[140px] h-[140px] rounded-full mix-blend-screen transition-all duration-700 blur-[20px] ${
              isAuraActive ? "siri-aura" : "opacity-0 scale-90"
            }`}
            style={{
              background:
                "radial-gradient(circle at 40% 40%, rgba(60,220,255,0.8) 0%, rgba(200,50,255,0.7) 35%, rgba(255,0,150,0.4) 70%, rgba(0,0,0,0) 100%)",
              boxShadow:
                "0 0 50px 20px rgba(255, 0, 150, 0.4), inset 0 0 20px 10px rgba(60,220,255,0.5)",
            }}
          />
        </div>

        {/* Core Orb */}
        <div
          className="relative z-10 flex justify-center items-center w-[130px] h-[130px] rounded-full cursor-pointer transform hover:scale-105 active:scale-95 transition-transform duration-300"
          onClick={handleClick}
          title="Tap to listen / Stop"
        >
          <video
            src="/img/ui/siri2.webm"
            autoPlay
            loop
            muted
            playsInline
            className={`relative z-10 h-[130px] w-[130px] object-contain transition-opacity duration-300 drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)] ${
              phase === "idle" ? "opacity-80" : "opacity-100"
            }`}
          />
        </div>

        {/* Close app button */}
        <button
          className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full bg-black/40 text-white/70 hover:text-white hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100 z-30 shadow-md backdrop-blur-sm"
          onClick={(e) => {
            e.stopPropagation();
            dismissSiri();
          }}
          title="Close Siri"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
