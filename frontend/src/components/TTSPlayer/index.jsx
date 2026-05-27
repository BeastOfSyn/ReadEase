import React, { useRef, useEffect, useState, useCallback } from 'react';
import { synthesize } from '../../services/tts';

function TTSPlayer({ text, onWordHighlight, disabled }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [voiceGender, setVoiceGender] = useState('female');
  const [timepoints, setTimepoints] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const checkIntervalRef = useRef(null);
  const currentFetchId = useRef(0);

  const stop = useCallback(() => {
    currentFetchId.current += 1; // invalidate any ongoing fetch
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null; // clear stale audio
    }
    setPlaying(false);
    setLoading(false); // clear loading state if interrupted
    setCurrentWordIndex(-1);
    if (onWordHighlight) onWordHighlight(null);
    if (checkIntervalRef.current) {
      clearInterval(checkIntervalRef.current);
      checkIntervalRef.current = null;
    }
  }, [onWordHighlight]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  useEffect(() => {
    const handleKey = e => { if (e.key === 'Escape') stop(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [stop]);

  // If the text changes, automatically stop and clear old audio
  useEffect(() => {
    stop();
  }, [text, stop]);

  const handlePlay = async () => {
    if (!text?.trim() || disabled) return;
    if (audioRef.current && !audioRef.current.ended) {
      audioRef.current.play();
      setPlaying(true);
      return;
    }
    setLoading(true);
    const fetchId = ++currentFetchId.current;

    try {
      // Backend generation is locked to 1.0 speaking rate. Our HTML5 Audio handles dynamic speed shifts.
      const res = await synthesize(text, { speakingRate: 1.0, voiceGender });
      
      // If stop() was called or another play() was initiated while fetching, ignore this result
      if (currentFetchId.current !== fetchId) return;

      const { audio_base64, timepoints: tp } = res.data;
      setTimepoints(tp || []);
      const audio = new Audio(`data:audio/mpeg;base64,${audio_base64}`);
      audioRef.current = audio;

      audio.onended = () => {
        setPlaying(false);
        setCurrentWordIndex(-1);
        if (onWordHighlight) onWordHighlight(null);
        if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
      };

      audio.onplay = () => setPlaying(true);
      audio.onpause = () => setPlaying(false);
      audio.playbackRate = speed;
      await audio.play();

      if (tp?.length) {
        checkIntervalRef.current = setInterval(() => {
          const ct = audio.currentTime;
          const idx = tp.findIndex((t, i) => {
            const next = tp[i + 1];
            const end = next ? next.startTime : ct + 1;
            return ct >= t.startTime && ct < end;
          });
          if (idx >= 0 && idx !== currentWordIndex) {
            setCurrentWordIndex(idx);
            if (onWordHighlight) onWordHighlight(tp[idx]?.wordIndex ?? idx);
          }
        }, 50);
      }
    } catch (err) {
      console.error(err);
      if (currentFetchId.current === fetchId) {
        alert('Error playing audio');
      }
    } finally {
      if (currentFetchId.current === fetchId) {
        setLoading(false);
      }
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
      if (checkIntervalRef.current) clearInterval(checkIntervalRef.current);
    }
  };

  return (
    <div className="glass-box" style={{ padding: '15px', marginBottom: '15px' }}>
      <p style={{ margin: '0 0 10px 0', fontWeight: 'bold' }}>Text-to-Speech</p>
      <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button 
          className="btn-primary" 
          onClick={playing ? handlePause : handlePlay}
          disabled={!text?.trim() || loading}
        >
          {loading && !playing ? 'Loading...' : (playing ? 'Pause' : 'Play text')}
        </button>
        <button className="btn-glass" onClick={stop}>Stop (ESC)</button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <label style={{ fontSize: '14px' }}>Speed: {speed.toFixed(1)}x</label>
          <input 
            type="range" 
            min="0.5" max="3" step="0.1" 
            value={speed} 
            onChange={e => setSpeed(parseFloat(e.target.value))}
          />
        </div>

        <select 
          className="input-field" 
          style={{ width: '120px', padding: '8px' }}
          value={voiceGender} 
          onChange={e => setVoiceGender(e.target.value)}
          disabled={playing}
        >
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
      </div>
    </div>
  );
}

export default TTSPlayer;
