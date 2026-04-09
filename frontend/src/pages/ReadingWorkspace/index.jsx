import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import TTSPlayer from '../../components/TTSPlayer';
import { api } from '../../services/api';
import {
  Box,
  Flex,
  Grid,
  Text,
  Textarea,
  Button,
  Select,
  Spinner,
  useToast,
  Divider,
  IconButton,
  Input,
  List,
  ListItem,
  ListIcon,
} from '@chakra-ui/react';
import { FiUpload, FiFileText } from 'react-icons/fi';
import {
  fetchDocuments,
  fetchDocument,
  simplifyText,
  simplifyPdf,
  clearCurrent,
} from '../../slices/documentsSlice';

function ReadingWorkspace() {
  const dispatch = useDispatch();
  const toast = useToast();
  const { documents, currentDocument, status } = useSelector(
    state => state.documents
  );
  const [inputText, setInputText] = useState('');
  const [level, setLevel] = useState('Medium');
  const [loading, setLoading] = useState(false);
  const fileInputRef = React.useRef(null);
  const readStartRef = useRef(null);

  useEffect(() => {
    if (currentDocument?.id) {
      readStartRef.current = { id: currentDocument.id, start: Date.now(), words: (currentDocument?.simplified || '').split(/\s+/).filter(Boolean).length };
    }
    return () => {
      const r = readStartRef.current;
      if (r && r.id) {
        const duration = (Date.now() - r.start) / 1000;
        if (duration > 5 && r.words > 0) {
          api.post('/analytics/reading-session', {
            document_id: r.id,
            word_count: r.words,
            duration_seconds: duration,
          }).catch(() => {});
        }
        readStartRef.current = null;
      }
    };
  }, [currentDocument?.id]);

  useEffect(() => {
    dispatch(fetchDocuments());
  }, [dispatch]);

  const handleSimplify = async () => {
    const trimmed = inputText?.trim();
    if (!trimmed || trimmed.length < 10) {
      toast({ title: 'Enter at least 10 characters', status: 'warning' });
      return;
    }
    setLoading(true);
    const res = await dispatch(simplifyText({ text: trimmed, level }));
    setLoading(false);
    if (simplifyText.fulfilled.match(res)) {
      setInputText('');
      toast({ title: 'Text simplified', status: 'success' });
    } else {
      toast({
        title: 'Error',
        description: res?.error?.message || 'Failed to simplify',
        status: 'error',
      });
    }
  };

  const handlePdfUpload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      toast({ title: 'Only PDF files allowed', status: 'error' });
      return;
    }
    setLoading(true);
    dispatch(simplifyPdf({ file, level })).then(res => {
      setLoading(false);
      if (simplifyPdf.fulfilled.match(res)) {
        toast({ title: 'PDF processed', status: 'success' });
        e.target.value = '';
      } else {
        toast({
          title: 'Error',
          description: res?.error?.message || 'Failed to process PDF',
          status: 'error',
        });
      }
    });
  };

  const handleSelectDocument = id => {
    dispatch(fetchDocument(id));
  };

  const [rulerEnabled, setRulerEnabled] = useState(false);
  const [rulerY, setRulerY] = useState(0);

  const handleMouseMove = (e) => {
    if (rulerEnabled) setRulerY(e.clientY);
  };

  return (
    <Flex direction="column" h="100vh" overflow="hidden" onMouseMove={handleMouseMove} position="relative">
      {/* Reading Ruler */}
      {rulerEnabled && (
        <Box
          position="fixed"
          left={0}
          right={0}
          top={`${rulerY - 18}px`}
          h="36px"
          bg="rgba(255, 220, 50, 0.25)"
          borderTop="2px solid rgba(255, 180, 0, 0.5)"
          borderBottom="2px solid rgba(255, 180, 0, 0.5)"
          pointerEvents="none"
          zIndex={999}
          transition="top 0.05s linear"
        />
      )}

      <Box p={4} borderBottom="1px" borderColor="gray.200">
        <Flex gap={4} align="center" flexWrap="wrap">
          <Textarea
            placeholder="Paste text to simplify..."
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            size="sm"
            w={{ base: '100%', md: '400px' }}
            minH="80px"
            fontFamily="OpenDyslexic, sans-serif"
            fontSize="16px"
          />
          <Select
            w="120px"
            value={level}
            onChange={e => setLevel(e.target.value)}
            size="sm">
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </Select>
          <Button
            colorScheme="blue"
            onClick={handleSimplify}
            isLoading={loading}
            isDisabled={!inputText?.trim() || loading}>
            Simplify
          </Button>
          <IconButton
            aria-label="Upload PDF"
            icon={<FiUpload />}
            onClick={() => fileInputRef.current?.click()}
            isDisabled={loading}
          />
          <Input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            display="none"
            onChange={handlePdfUpload}
          />
          <Button
            size="sm"
            variant={rulerEnabled ? 'solid' : 'outline'}
            colorScheme={rulerEnabled ? 'yellow' : 'gray'}
            onClick={() => setRulerEnabled(r => !r)}
            leftIcon={<span>📏</span>}
            title="Toggle Reading Ruler"
          >
            Reading Ruler {rulerEnabled ? 'ON' : 'OFF'}
          </Button>
        </Flex>
      </Box>

      <Flex flex={1} overflow="hidden">
        <Box
          w="240px"
          borderRight="1px"
          borderColor="gray.200"
          overflowY="auto"
          p={2}>
          <Text fontWeight="bold" mb={2} fontSize="sm">
            Documents
          </Text>
          <List spacing={1}>
            {documents.map(d => (
              <ListItem
                key={d.id}
                cursor="pointer"
                p={2}
                borderRadius="md"
                _hover={{ bg: 'gray.100' }}
                onClick={() => handleSelectDocument(d.id)}
                bg={currentDocument?.id === d.id ? 'blue.50' : undefined}>
                <ListIcon as={FiFileText} />
                {(d.original_preview || 'Untitled').slice(0, 40)}...
              </ListItem>
            ))}
          </List>
        </Box>

        <Grid
          templateColumns={{ base: '1fr', lg: '1fr 1fr' }}
          flex={1}
          overflow="auto"
          gap={0}
          minW={0}>
          <Box
            p={6}
            overflowY="auto"
            borderRight={{ lg: '1px' }}
            borderColor="gray.200">
            <Text fontWeight="bold" mb={2} fontSize="lg">
              Original
            </Text>
            {status === 'loading' && !currentDocument ? (
              <Spinner />
            ) : currentDocument?.original ? (
              <Text
                fontFamily="OpenDyslexic, sans-serif"
                fontSize="16px"
                lineHeight="1.8"
                whiteSpace="pre-wrap">
                {currentDocument.original}
              </Text>
            ) : (
              <Text color="gray.500">Select a document or simplify new text.</Text>
            )}
          </Box>
          <Box p={6} overflowY="auto">
            <Text fontWeight="bold" mb={2} fontSize="lg">
              Simplified
            </Text>
            {currentDocument?.simplified && (
              <Box mb={3}>
                <TTSPlayer
                  text={currentDocument.simplified}
                  disabled={loading}
                />
              </Box>
            )}
            {currentDocument?.readability_metrics && (
              <Box mb={2} fontSize="sm" color="gray.600">
                Flesch-Kincaid: {currentDocument.readability_metrics.flesch_kincaid_grade} |
                Semantic: {(currentDocument.semantic_score * 100).toFixed(1)}%
              </Box>
            )}
            {currentDocument?.simplified ? (
              <Text
                fontFamily="OpenDyslexic, sans-serif"
                fontSize="16px"
                lineHeight="1.8"
                whiteSpace="pre-wrap">
                {currentDocument.simplified}
              </Text>
            ) : (
              <Text color="gray.500">Simplified text will appear here.</Text>
            )}
          </Box>
        </Grid>
      </Flex>
    </Flex>
  );
}

export default ReadingWorkspace;
