import React from 'react';
import { ButtonGroup, IconButton, Text, Flex } from '@chakra-ui/react';
import { AddIcon, MinusIcon } from '@chakra-ui/icons';
import { BiReset } from 'react-icons/bi';
import { useDispatch, useSelector } from 'react-redux';
import { zoomIn, zoomOut, resetZoom } from '../../slices/uiSlice';

function ChangeFontSize() {
  const dispatch = useDispatch();
  const zoom = useSelector(state => state.ui.fontSizeMultiplier);

  return (
    <Flex align='center' justify='space-between'>
      <Text>Font size ({Math.round(zoom * 100)}%):</Text>
      <ButtonGroup isAttached>
        <IconButton icon={<MinusIcon />} onClick={() => dispatch(zoomOut())} aria-label="Decrease font size" />
        <IconButton icon={<BiReset />} onClick={() => dispatch(resetZoom())} aria-label="Reset font size" />
        <IconButton icon={<AddIcon />} onClick={() => dispatch(zoomIn())} aria-label="Increase font size" />
      </ButtonGroup>
    </Flex>
  );
}

export default ChangeFontSize;
