import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Slider,
  SliderTrack,
  SliderFilledTrack,
  SliderThumb,
  HStack,
  Text,
  Select,
} from '@chakra-ui/react';
import { synthesize } from '../../services/tts';

/**
 * TTS Player with word-level highlighting (REQ-13), pause/resume (REQ-14),
 * speed 0.5x-3.0x (REQ-12), ESC emergency stop (SRS 5.2).
 */
function TTSPlayer({ text, onWordHighlight, disabled }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [voiceGender, setVoiceGender] = useState('female');
  const [timepoints, setTimepoints] = useState([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const checkIntervalRef = useRef(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlaying(false);
    setCurrentWordIndex(-1);
    onWordHighlight?.(null);
    if (checkIntervalRef.current) {
      clearInterval(checkIntervalRef.current);
      checkIntervalRef.current = null;
    }
  }, [onWordHighlight]);

  useEffect(() => {
    const handleKey = e => {
      if (e.key === 'Escape') stop();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [stop]);

  const handlePlay = async () => {
    if (!text?.trim() || disabled) return;
    if (audioRef.current && !audioRef.current.ended) {
      audioRef.current.play();
      setPlaying(true);
      return;
    }
    setLoading(true);
    try {
      const res = await synthesize(text, {
        speakingRate: speed,
        voiceGender,
      });
      const { audio_base64, timepoints: tp } = res.data;
      setTimepoints(tp || []);
      const audio = new Audio(`data:audio/mpeg;base64,${audio_base64}`);
      audioRef.current = audio;

      audio.onended = () => {
        setPlaying(false);
        setCurrentWordIndex(-1);
        onWordHighlight?.(null);
        if (checkIntervalRef.current) {
          clearInterval(checkIntervalRef.current);
        }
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
            onWordHighlight?.(tp[idx]?.wordIndex ?? idx);
          }
        }, 50);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    }
  };

  return (
    <Box p={4} borderWidth="1px" borderRadius="md" bg="gray.50">
      <Text fontWeight="bold" mb={2} fontSize="sm">
        Text-to-Speech
      </Text>
      <HStack spacing={4} flexWrap="wrap">
        <Button
          size="sm"
          colorScheme="blue"
          onClick={playing ? handlePause : handlePlay}
          isDisabled={!text?.trim() || loading}
          isLoading={loading && !playing}>
          {playing ? 'Pause' : 'Play'}
        </Button>
        <Button size="sm" variant="outline" onClick={stop}>
          Stop (ESC)
        </Button>
        <Box w="120px">
          <Text fontSize="xs">Speed: {speed.toFixed(1)}x</Text>
          <Slider
            min={0.5}
            max={3}
            step={0.1}
            value={speed}
            onChange={v => setSpeed(v)}
            isDisabled={playing}>
            <SliderTrack>
              <SliderFilledTrack />
            </SliderTrack>
            <SliderThumb />
          </Slider>
        </Box>
        <Select
          size="sm"
          w="100px"
          value={voiceGender}
          onChange={e => setVoiceGender(e.target.value)}
          isDisabled={playing}>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </Select>
      </HStack>
    </Box>
  );
}

export default TTSPlayer;
