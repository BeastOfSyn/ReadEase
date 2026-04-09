import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Text,
  VStack,
  HStack,
  Badge,
  useToast,
  Progress,
  Spinner,
} from '@chakra-ui/react';
import { api } from '../../services/api';

/**
 * Phonics Portal - REQ-16 to REQ-19.
 * Web Speech API for pronunciation, gamified UI, level progression.
 */
function PhonicsPortal() {
  const [levels, setLevels] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [currentExercise, setCurrentExercise] = useState(0);
  const [progress, setProgress] = useState(null);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api.get('/phonics/levels').then(res => setLevels(res.data || [])).catch(() => setLevels([]));
    api.get('/phonics/progress').then(res => {
      setProgress(res.data);
      setCurrentLevel(res.data?.current_level || 1);
    }).catch(() => setProgress(null)).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (currentLevel) {
      api.get('/phonics/exercises', { params: { level: currentLevel } })
        .then(res => {
          setExercises(res.data || []);
          setCurrentExercise(0);
        })
        .catch(() => setExercises([]));
    }
  }, [currentLevel]);

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({ title: 'Speech recognition not supported', status: 'error' });
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = e => {
      const t = Array.from(e.results).map(r => r[0].transcript).join('');
      setTranscript(t);
    };
    recognition.start();
    setListening(true);
    recognition.onend = () => setListening(false);
    window._phonicsRecognition = recognition;
  };

  const stopListening = () => {
    if (window._phonicsRecognition) {
      window._phonicsRecognition.stop();
    }
    setListening(false);
  };

  const handleSubmit = async () => {
    const ex = exercises[currentExercise];
    if (!ex || !transcript.trim()) {
      toast({ title: 'Say the word first', status: 'warning' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/phonics/submit', {
        exercise_id: ex.id,
        level: currentLevel,
        transcript: transcript.trim(),
        expected: ex.expected,
      });
      const { accuracy, passed, sessions_remaining } = res.data;
      toast({
        title: passed ? 'Correct!' : 'Keep practicing',
        description: `Accuracy: ${(accuracy * 100).toFixed(0)}%`,
        status: passed ? 'success' : 'info',
      });
      setTranscript('');
      if (currentExercise < exercises.length - 1) {
        setCurrentExercise(i => i + 1);
      } else {
        setCurrentLevel(l => Math.min(5, l + 1));
      }
    } catch (err) {
      toast({ title: err.response?.data?.detail || 'Error', status: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner />;

  const ex = exercises[currentExercise];

  return (
    <Box p={8} maxW="600px" mx="auto">
      <Text fontSize="2xl" fontWeight="bold" mb={4}>
        Phonics Portal
      </Text>
      {progress && (
        <HStack mb={4} spacing={4}>
          <Badge colorScheme="blue">Level {progress.current_level}</Badge>
          {progress.badges?.map((b, i) => (
            <Badge key={i} colorScheme="green">{b}</Badge>
          ))}
        </HStack>
      )}
      <VStack spacing={6} align="stretch">
        {ex ? (
          <>
            <Box p={6} bg="blue.50" borderRadius="lg">
              <Text fontSize="xl" fontFamily="OpenDyslexic" mb={2}>
                Blend: {ex.prompt}
              </Text>
              <Text fontSize="sm" color="gray.600">Expected: {ex.expected}</Text>
            </Box>
            <HStack>
              <Button
                colorScheme={listening ? 'red' : 'blue'}
                onClick={listening ? stopListening : startListening}>
                {listening ? 'Stop' : 'Start'} Recording
              </Button>
              <Text>{transcript || '...'}</Text>
            </HStack>
            <Button
              colorScheme="green"
              onClick={handleSubmit}
              isLoading={submitting}
              isDisabled={!transcript.trim()}>
              Submit
            </Button>
          </>
        ) : (
          <Text>No exercises available. Select a level.</Text>
        )}
      </VStack>
    </Box>
  );
}

export default PhonicsPortal;
