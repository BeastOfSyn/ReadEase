import React, { useEffect, useState } from 'react';
import {
  Box,
  Text,
  VStack,
  HStack,
  Button,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  useToast,
} from '@chakra-ui/react';
import { api } from '../../services/api';

/**
 * Analytics Dashboard - REQ-21 to REQ-25.
 * 30/90-day trends, benchmarking, educator export.
 */
function AnalyticsDashboard() {
  const [trends, setTrends] = useState([]);
  const [benchmark, setBenchmark] = useState(null);
  const [recommendations, setRecommendations] = useState(null);
  const [days, setDays] = useState(30);
  const toast = useToast();

  useEffect(() => {
    api.get('/analytics/trends', { params: { days } })
      .then(res => setTrends(res.data || []))
      .catch(() => setTrends([]));
  }, [days]);

  useEffect(() => {
    api.get('/analytics/benchmark').then(res => setBenchmark(res.data)).catch(() => setBenchmark(null));
    api.get('/analytics/recommendations').then(res => setRecommendations(res.data)).catch(() => setRecommendations(null));
  }, []);

  const handleExport = () => {
    api.get('/analytics/export/csv', { params: { days }, responseType: 'blob' })
      .then(res => {
        const url = window.URL.createObjectURL(new Blob([res.data]));
        const a = document.createElement('a');
        a.href = url;
        a.download = 'reading_report.csv';
        a.click();
        window.URL.revokeObjectURL(url);
        toast({ title: 'Report downloaded', status: 'success' });
      })
      .catch(() => toast({ title: 'Export failed', status: 'error' }));
  };

  const avgWpm = trends.length ? (trends.reduce((s, t) => s + t.avg_wpm, 0) / trends.length).toFixed(1) : '-';

  return (
    <Box p={8}>
      <Text fontSize="2xl" fontWeight="bold" mb={6}>
        Reading Analytics
      </Text>
      <HStack mb={6} spacing={4}>
        <Button size="sm" onClick={() => setDays(30)} colorScheme={days === 30 ? 'blue' : 'gray'}>
          30 days
        </Button>
        <Button size="sm" onClick={() => setDays(90)} colorScheme={days === 90 ? 'blue' : 'gray'}>
          90 days
        </Button>
        <Button size="sm" onClick={handleExport} variant="outline">
          Export CSV
        </Button>
      </HStack>
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} mb={8}>
        <Stat>
          <StatLabel>Avg WPM (30d)</StatLabel>
          <StatNumber>{avgWpm}</StatNumber>
        </Stat>
        {benchmark && (
          <>
            <Stat>
              <StatLabel>Your WPM</StatLabel>
              <StatNumber>{benchmark.user_wpm}</StatNumber>
            </Stat>
            <Stat>
              <StatLabel>Target (Grade {benchmark.grade_level})</StatLabel>
              <StatNumber>{benchmark.target_wpm}</StatNumber>
            </Stat>
          </>
        )}
      </SimpleGrid>
      {recommendations && (
        <Box p={4} bg="blue.50" borderRadius="md" mb={6}>
          <Text fontWeight="bold">Recommended difficulty</Text>
          <Text>{recommendations.recommended_level} (based on {recommendations.based_on_wpm} WPM)</Text>
        </Box>
      )}
      <VStack align="stretch" spacing={2}>
        <Text fontWeight="bold">Daily WPM Trend</Text>
        {trends.slice(-14).map(t => (
          <HStack key={t.date} justify="space-between" p={2} bg="gray.50" borderRadius="md">
            <Text>{t.date}</Text>
            <Text fontWeight="bold">{t.avg_wpm} WPM</Text>
            <Text fontSize="sm" color="gray.600">{t.sessions} sessions</Text>
          </HStack>
        ))}
      </VStack>
    </Box>
  );
}

export default AnalyticsDashboard;
