import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Repeat,
  Volume2,
  VolumeX,
} from 'lucide-react';
import VideoTemplate, { SCENE_DURATIONS } from './VideoTemplate';
import { useSceneControls } from './useSceneControls';
import './video-controls.css';

const SCENE_DETAILS = [
  { title: 'الافتتاح', filePath: 'src/components/video/scenes/HookScene.tsx' },
  { title: 'المنتج', filePath: 'src/components/video/scenes/ProductScene.tsx' },
  { title: 'التفاصيل', filePath: 'src/components/video/scenes/DetailScene.tsx' },
  { title: 'العلامة', filePath: 'src/components/video/scenes/BrandScene.tsx' },
  { title: 'الدعوة', filePath: 'src/components/video/scenes/CtaScene.tsx' },
];

function formatTime(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function announceSceneSelection(index: number) {
  const details = SCENE_DETAILS[index];
  if (!details) return;
  window.parent.postMessage({
    type: 'REPLIT_VIDEO_SCENE_SELECTED',
    payload: {
      sceneIndex: index,
      sceneCount: SCENE_DETAILS.length,
      sceneTitle: details.title,
      filePath: details.filePath,
      lineNumber: 1,
    },
  }, '*');
}

function ProgressStatus({
  sceneKeys, activeIndex, activeDuration, activeStartTime, totalDuration, tick, paused, onJump,
}: {
  sceneKeys: string[];
  activeIndex: number;
  activeDuration: number;
  activeStartTime: number;
  totalDuration: number;
  tick: number;
  paused: boolean;
  onJump: (index: number) => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const elapsedBeforePause = useRef(0);

  useEffect(() => {
    setElapsed(0);
    elapsedBeforePause.current = 0;
  }, [tick]);

  useEffect(() => {
    if (paused) return;
    const startedAt = performance.now();
    const interval = window.setInterval(() => {
      setElapsed(elapsedBeforePause.current + performance.now() - startedAt);
    }, 60);
    return () => {
      window.clearInterval(interval);
      elapsedBeforePause.current += performance.now() - startedAt;
    };
  }, [tick, paused]);

  const fullElapsed = Math.min(totalDuration, activeStartTime + Math.min(elapsed, activeDuration));
  const percent = activeDuration > 0 ? Math.min(100, (elapsed / activeDuration) * 100) : 0;

  return (
    <>
      <div className="vera-progress-segments">
        {sceneKeys.map((scene, index) => (
          <button
            className="vera-progress-segment"
            key={scene}
            type="button"
            aria-label={`الانتقال إلى المشهد ${index + 1}`}
            aria-current={activeIndex === index ? 'true' : undefined}
            onClick={() => onJump(index)}
          >
            <span
              className="vera-progress-fill"
              style={{ width: activeIndex === index ? `${percent}%` : activeIndex > index ? '100%' : '0%' }}
            />
          </button>
        ))}
      </div>
      <span className="vera-control-count">{activeIndex + 1}<i>/</i>{sceneKeys.length}</span>
      <span className="vera-control-time" role="timer">
        {formatTime(fullElapsed)} <i>/</i> {formatTime(totalDuration)}
      </span>
    </>
  );
}

export default function VideoWithControls() {
  const isIframed = typeof window !== 'undefined' && window.self !== window.top;
  const {
    sceneKeys, activeIndex, locked, paused, mountKey, tick, durations,
    activeDuration, activeStartTime, totalDuration, onSceneChange,
    jumpTo, toggleLock, togglePause,
  } = useSceneControls(SCENE_DURATIONS);
  const [muted, setMuted] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [tapPinned, setTapPinned] = useState(false);
  const sensorRef = useRef<HTMLDivElement | null>(null);

  const handleJump = useCallback((index: number) => {
    jumpTo(index);
    announceSceneSelection(index);
  }, [jumpTo]);

  useEffect(() => {
    if (!paused) return;
    const animations = document.getAnimations().filter((animation) => animation.playState === 'running');
    animations.forEach((animation) => animation.pause());
    return () => animations.forEach((animation) => animation.play());
  }, [paused]);

  useEffect(() => {
    if (!(collapsed && tapPinned)) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') return;
      if (sensorRef.current && !sensorRef.current.contains(event.target as Node)) setTapPinned(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [collapsed, tapPinned]);

  if (!isIframed) return <VideoTemplate />;

  const visible = !collapsed || hovering || tapPinned;
  return (
    <div className="vera-control-shell">
      <VideoTemplate
        key={mountKey}
        durations={durations}
        loop
        paused={paused}
        muted={muted}
        onSceneChange={onSceneChange}
      />
      <div
        ref={sensorRef}
        className="vera-control-sensor"
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovering(true); }}
        onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHovering(false); }}
        onPointerDown={(event) => { if (event.pointerType !== 'mouse' && collapsed) setTapPinned(true); }}
      >
        <div className="vera-control-sensor-fill" aria-hidden="true" />
        <div className={`vera-control-bar${visible ? ' is-visible' : ''}`} aria-hidden={!visible}>
          <button type="button" onClick={togglePause} aria-label={paused ? 'تشغيل' : 'إيقاف مؤقت'} title={paused ? 'تشغيل' : 'إيقاف مؤقت'}>
            {paused ? <Play /> : <Pause />}
          </button>
          <button
            type="button"
            className={locked ? 'is-selected' : ''}
            onClick={toggleLock}
            aria-label={locked ? 'إلغاء تكرار المشهد' : 'تكرار المشهد'}
            aria-pressed={locked}
          >
            <Repeat />
          </button>
          <button
            type="button"
            className={muted ? 'is-selected' : ''}
            onClick={() => setMuted((value) => !value)}
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            aria-pressed={muted}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
          <div className="vera-control-divider" />
          <ProgressStatus
            sceneKeys={sceneKeys}
            activeIndex={activeIndex}
            activeDuration={activeDuration}
            activeStartTime={activeStartTime}
            totalDuration={totalDuration}
            tick={tick}
            paused={paused}
            onJump={handleJump}
          />
          <button
            type="button"
            onClick={() => {
              setCollapsed((value) => {
                if (!value) { setHovering(false); setTapPinned(false); }
                return !value;
              });
            }}
            aria-label={collapsed ? 'إظهار عناصر التحكم' : 'إخفاء عناصر التحكم'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronUp /> : <ChevronDown />}
          </button>
        </div>
      </div>
    </div>
  );
}
