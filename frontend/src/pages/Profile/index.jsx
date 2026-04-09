import React, { useEffect, useState } from 'react';
import {
  Box, Flex, VStack, HStack, Heading, Text, Avatar, Button,
  Select, Textarea, Input, Divider, Badge, Stat, StatLabel,
  StatNumber, StatHelpText, Grid, GridItem, useToast,
  useColorModeValue, FormControl, FormLabel, Spinner,
} from '@chakra-ui/react';
import { api } from '../../services/api';
import { FiEdit2, FiSave, FiX } from 'react-icons/fi';
import { GiBookmarklet } from 'react-icons/gi';
import { MdSpeed, MdPsychology } from 'react-icons/md';
import { BsLightningChargeFill } from 'react-icons/bs';

const CAPACITY_COLOR = {
  beginner: 'orange',
  developing: 'blue',
  proficient: 'teal',
  advanced: 'purple',
};

const DYSLEXIA_LABELS = {
  phonological: 'Phonological',
  surface: 'Surface',
  rapid_naming: 'Rapid Naming',
  double_deficit: 'Double Deficit',
  unspecified: 'Unspecified',
};

function Profile() {
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.100', 'gray.700');

  useEffect(() => {
    api.get('/auth/me').then(res => {
      setProfile(res.data);
      setForm(res.data);
    }).catch(() => {
      toast({ title: 'Could not load profile', status: 'error' });
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', {
        name: form.name,
        dyslexia_type: form.dyslexia_type,
        learning_capacity: form.learning_capacity,
        preferred_font: form.preferred_font,
        preferred_simplification_level: form.preferred_simplification_level,
        tts_voice: form.tts_voice,
        tts_speed: form.tts_speed ? parseFloat(form.tts_speed) : undefined,
        bio: form.bio,
      });
      setProfile(res.data);
      setEditing(false);
      toast({ title: 'Profile saved!', status: 'success', duration: 2000 });
    } catch (e) {
      toast({ title: 'Failed to save', description: e?.response?.data?.detail || e.message, status: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return (
    <Flex justify="center" align="center" h="60vh">
      <Spinner size="xl" color="brand.500" />
    </Flex>
  );

  return (
    <Box maxW="900px" mx="auto" p={6}>
      <Heading mb={6} fontSize="2xl">My Profile</Heading>

      {/* Header Card */}
      <Box bg={cardBg} borderRadius="2xl" border="1px solid" borderColor={borderColor}
        boxShadow="sm" p={6} mb={6}>
        <Flex gap={6} align="center" flexWrap="wrap">
          <Avatar size="xl" src={profile.profile_picture} name={profile.name || profile.email} />
          <VStack align="start" spacing={1} flex={1}>
            {editing ? (
              <Input
                value={form.name || ''}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                fontWeight="bold"
                fontSize="xl"
                variant="flushed"
                placeholder="Your name"
              />
            ) : (
              <Heading fontSize="xl">{profile.name || 'No name set'}</Heading>
            )}
            <Text color="gray.500" fontSize="sm">{profile.email}</Text>
            <HStack>
              <Badge colorScheme="blue">{profile.role}</Badge>
              <Badge colorScheme={CAPACITY_COLOR[profile.learning_capacity] || 'gray'}>
                {profile.learning_capacity}
              </Badge>
            </HStack>
            {editing ? (
              <Textarea
                value={form.bio || ''}
                onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                placeholder="Write a short bio..."
                size="sm"
                mt={2}
                maxLength={300}
              />
            ) : (
              <Text fontSize="sm" color="gray.500" mt={1}>{profile.bio || 'No bio yet.'}</Text>
            )}
          </VStack>
          <VStack>
            {editing ? (
              <HStack>
                <Button leftIcon={<FiSave />} colorScheme="blue" size="sm"
                  onClick={handleSave} isLoading={saving}>Save</Button>
                <Button leftIcon={<FiX />} variant="outline" size="sm"
                  onClick={() => { setEditing(false); setForm(profile); }}>Cancel</Button>
              </HStack>
            ) : (
              <Button leftIcon={<FiEdit2 />} variant="outline" size="sm"
                onClick={() => setEditing(true)}>Edit Profile</Button>
            )}
          </VStack>
        </Flex>
      </Box>

      {/* Stats Row */}
      <Grid templateColumns="repeat(3, 1fr)" gap={4} mb={6}>
        {[
          { icon: <GiBookmarklet size={22} />, label: 'Docs Read', value: profile.total_documents_read ?? 0 },
          { icon: <MdSpeed size={22} />, label: 'Reading Speed', value: profile.reading_speed_wpm ? `${profile.reading_speed_wpm} WPM` : 'Not measured' },
          { icon: <BsLightningChargeFill size={22} />, label: 'Day Streak', value: `${profile.streak_days ?? 0} days` },
        ].map(({ icon, label, value }) => (
          <GridItem key={label}>
            <Box bg={cardBg} borderRadius="xl" border="1px solid" borderColor={borderColor}
              p={4} textAlign="center">
              <Flex justify="center" color="brand.500" mb={1}>{icon}</Flex>
              <Text fontSize="xs" color="gray.500">{label}</Text>
              <Text fontWeight="bold" fontSize="lg">{value}</Text>
            </Box>
          </GridItem>
        ))}
      </Grid>

      {/* Settings Card */}
      <Box bg={cardBg} borderRadius="2xl" border="1px solid" borderColor={borderColor}
        boxShadow="sm" p={6}>
        <Heading fontSize="md" mb={4} display="flex" alignItems="center" gap={2}>
          <MdPsychology /> Learning & Accessibility Settings
        </Heading>
        <Divider mb={4} />
        <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={5}>
          <FormControl>
            <FormLabel fontSize="sm">Dyslexia Type</FormLabel>
            {editing ? (
              <Select size="sm" value={form.dyslexia_type || 'unspecified'}
                onChange={e => setForm(f => ({ ...f, dyslexia_type: e.target.value }))}>
                <option value="phonological">Phonological</option>
                <option value="surface">Surface</option>
                <option value="rapid_naming">Rapid Naming</option>
                <option value="double_deficit">Double Deficit</option>
                <option value="unspecified">Unspecified</option>
              </Select>
            ) : (
              <Badge colorScheme="purple">{DYSLEXIA_LABELS[profile.dyslexia_type] || 'Unspecified'}</Badge>
            )}
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm">Learning Capacity</FormLabel>
            {editing ? (
              <Select size="sm" value={form.learning_capacity || 'developing'}
                onChange={e => setForm(f => ({ ...f, learning_capacity: e.target.value }))}>
                <option value="beginner">Beginner</option>
                <option value="developing">Developing</option>
                <option value="proficient">Proficient</option>
                <option value="advanced">Advanced</option>
              </Select>
            ) : (
              <Badge colorScheme={CAPACITY_COLOR[profile.learning_capacity] || 'gray'}>
                {profile.learning_capacity}
              </Badge>
            )}
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm">Preferred Font</FormLabel>
            {editing ? (
              <Select size="sm" value={form.preferred_font || 'OpenDyslexic'}
                onChange={e => setForm(f => ({ ...f, preferred_font: e.target.value }))}>
                <option value="OpenDyslexic">OpenDyslexic</option>
                <option value="Arial">Arial</option>
                <option value="Calibri">Calibri</option>
                <option value="ComicSans">Comic Sans</option>
                <option value="Inter">Inter</option>
              </Select>
            ) : (
              <Text fontSize="sm" fontFamily={profile.preferred_font}>{profile.preferred_font}</Text>
            )}
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm">Default Simplification Level</FormLabel>
            {editing ? (
              <Select size="sm" value={form.preferred_simplification_level || 'Medium'}
                onChange={e => setForm(f => ({ ...f, preferred_simplification_level: e.target.value }))}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </Select>
            ) : (
              <Badge>{profile.preferred_simplification_level}</Badge>
            )}
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm">TTS Voice</FormLabel>
            {editing ? (
              <Select size="sm" value={form.tts_voice || 'female'}
                onChange={e => setForm(f => ({ ...f, tts_voice: e.target.value }))}>
                <option value="female">Female</option>
                <option value="male">Male (UK)</option>
              </Select>
            ) : (
              <Text fontSize="sm" textTransform="capitalize">{profile.tts_voice}</Text>
            )}
          </FormControl>

          <FormControl>
            <FormLabel fontSize="sm">TTS Speed</FormLabel>
            {editing ? (
              <Select size="sm" value={form.tts_speed || 1.0}
                onChange={e => setForm(f => ({ ...f, tts_speed: e.target.value }))}>
                <option value={0.5}>0.5x Slow</option>
                <option value={0.75}>0.75x</option>
                <option value={1.0}>1.0x Normal</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x Fast</option>
                <option value={2.0}>2.0x Very Fast</option>
              </Select>
            ) : (
              <Text fontSize="sm">{profile.tts_speed}x</Text>
            )}
          </FormControl>
        </Grid>
      </Box>
    </Box>
  );
}

export default Profile;
