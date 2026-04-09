import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Avatar, Button, HStack, useColorMode, Tooltip } from '@chakra-ui/react';
import { logout } from '../../../slices/userSlice';
import { useHistory } from 'react-router-dom';

function RightMenu() {
  const { authenticated, profilePicture } = useSelector(state => state.user);
  const dispatch = useDispatch();
  const { colorMode, toggleColorMode } = useColorMode();
  const history = useHistory();

  const handleLogout = () => {
    dispatch(logout());
  };

  if (authenticated) {
    return (
      <HStack spacing={4}>
        <Button onClick={toggleColorMode} variant="ghost" aria-label="Toggle Dark Mode" minW="auto" px={2}>
          {colorMode === 'light' ? '🌙' : '☀️'}
        </Button>
        <Tooltip label="My Profile" placement="bottom">
          <Avatar
            size={{ base: 'sm', md: 'md' }}
            bg='brand.500'
            src={profilePicture}
            cursor="pointer"
            onClick={() => history.push('/profile')}
            _hover={{ ring: 2, ringColor: 'brand.400', transform: 'scale(1.05)' }}
            transition="all 0.2s"
          />
        </Tooltip>
        <Button colorScheme='red' variant='outline' onClick={handleLogout} size="sm">
          Log out
        </Button>
      </HStack>
    );
  }
  return null;
}

export default RightMenu;
