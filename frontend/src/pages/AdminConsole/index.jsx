import React, { useEffect, useState } from 'react';
import {
  Box,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Button,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  useToast,
  Badge,
} from '@chakra-ui/react';
import { api } from '../../services/api';

/**
 * Admin Console - REQ-26 to REQ-30.
 */
function AdminConsole() {
  const [users, setUsers] = useState([]);
  const [health, setHealth] = useState(null);
  const [usage, setUsage] = useState(null);
  const [auditLog, setAuditLog] = useState([]);
  const toast = useToast();

  useEffect(() => {
    api.get('/admin/users').then(res => setUsers(res.data || [])).catch(() => setUsers([]));
    api.get('/admin/health').then(res => setHealth(res.data)).catch(() => setHealth(null));
    api.get('/admin/usage').then(res => setUsage(res.data)).catch(() => setUsage(null));
    api.get('/admin/audit-log').then(res => setAuditLog(res.data || [])).catch(() => setAuditLog([]));
  }, []);

  const handleDeleteUser = (id) => {
    if (!window.confirm('Delete this user?')) return;
    api.delete(`/admin/users/${id}`)
      .then(() => {
        setUsers(users.filter(u => u.id !== id));
        toast({ title: 'User deleted', status: 'success' });
      })
      .catch(() => toast({ title: 'Delete failed', status: 'error' }));
  };

  return (
    <Box p={8}>
      <Text fontSize="2xl" fontWeight="bold" mb={6}>
        Admin Console
      </Text>
      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={4} mb={8}>
        <Stat>
          <StatLabel>Database</StatLabel>
          <StatNumber>
            <Badge colorScheme={health?.database === 'ok' ? 'green' : 'red'}>
              {health?.database || 'unknown'}
            </Badge>
          </StatNumber>
        </Stat>
        {usage && (
          <>
            <Stat>
              <StatLabel>Total Users</StatLabel>
              <StatNumber>{usage.total_users}</StatNumber>
            </Stat>
            <Stat>
              <StatLabel>Documents</StatLabel>
              <StatNumber>{usage.total_documents}</StatNumber>
            </Stat>
            <Stat>
              <StatLabel>Active (7d)</StatLabel>
              <StatNumber>{usage.active_users_7d}</StatNumber>
            </Stat>
          </>
        )}
      </SimpleGrid>
      <Text fontWeight="bold" mb={4}>Users</Text>
      <Table size="sm">
        <Thead>
          <Tr>
            <Th>Email</Th>
            <Th>Name</Th>
            <Th>Role</Th>
            <Th>Actions</Th>
          </Tr>
        </Thead>
        <Tbody>
          {users.map(u => (
            <Tr key={u.id}>
              <Td>{u.email}</Td>
              <Td>{u.name || '-'}</Td>
              <Td><Badge>{u.role}</Badge></Td>
              <Td>
                <Button size="xs" colorScheme="red" onClick={() => handleDeleteUser(u.id)}>
                  Delete
                </Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
      <Text fontWeight="bold" mt={8} mb={4}>Audit Log</Text>
      <Box overflowX="auto" maxH="300px" overflowY="auto">
        {auditLog.slice(0, 20).map((l, i) => (
          <Box key={i} p={2} borderBottom="1px" fontSize="sm">
            {l.action} - {new Date(l.created_at).toLocaleString()}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default AdminConsole;
