import React from 'react';
import { syllable } from 'syllable';

// Splits a word by syllable via simple heuristic or fallback to 'syllable' library count
const splitWordIntoSyllables = (word) => {
  // A very basic English syllable split heuristic for visual separation.
  // We use regex to match vowels and subsequent consonants.
  const regex = /[^aeiouy]*[aeiouy]+(?:[^aeiouy]*$|[^aeiouy](?=[^aeiouy]))?/gi;
  const parts = word.match(regex);
  if (!parts) return [word];
  return parts;
};

const SyllableWord = ({ text }) => {
  // Split pure words, ignore punctuation attached
  const match = text.match(/^([\W]*)(.*?)([\W]*)$/);
  if (!match) return <span>{text}</span>;
  
  const [, prefix, word, suffix] = match;
  if (!word) return <span>{text}</span>;

  const syllables = splitWordIntoSyllables(word);

  return (
    <span style={{ display: 'inline-block', margin: '0 4px' }}>
      {prefix}
      {syllables.map((syl, i) => (
        <React.Fragment key={i}>
          <span className="syllable-part">{syl}</span>
          {i < syllables.length - 1 && <span className="syllable-dot">•</span>}
        </React.Fragment>
      ))}
      {suffix}
    </span>
  );
};

const PhonicsWord = ({ text, noMargin = false }) => {
  // Find ch, sh, th, ph, wh, ea, ou, ie, ei
  const phonemes = /(ch|sh|th|ph|wh|ea|ou|ie|ei)/gi;
  const parts = text.split(phonemes);
  
  return (
    <span style={noMargin ? {} : { display: 'inline-block', margin: '0 4px' }}>
      {parts.map((part, i) => {
        if (part.match(phonemes)) {
          return <span key={i} className={`phoneme-${part.toLowerCase()}`}>{part}</span>;
        }
        return <span key={i}>{part}</span>;
      })}
    </span>
  );
};

const PhonicsSyllableWord = ({ text }) => {
  // Split pure words, ignore punctuation attached
  const match = text.match(/^([\W]*)(.*?)([\W]*)$/);
  if (!match) return <span>{text}</span>;
  
  const [, prefix, word, suffix] = match;
  if (!word) return <span>{text}</span>;

  const syllables = splitWordIntoSyllables(word);

  return (
    <span style={{ display: 'inline-block', margin: '0 4px' }}>
      {prefix}
      {syllables.map((syl, i) => (
        <React.Fragment key={i}>
          <span className="syllable-part">
            <PhonicsWord text={syl} noMargin={true} />
          </span>
          {i < syllables.length - 1 && <span className="syllable-dot">•</span>}
        </React.Fragment>
      ))}
      {suffix}
    </span>
  );
};

export const ProcessedText = ({ content, syllableMode, phonicsMode }) => {
  if (!content) return null;

  // Render pure text if no modes enabled
  if (!syllableMode && !phonicsMode) {
    return <span>{content}</span>;
  }

  const words = content.split(/\s+/);
  
  return (
    <div style={{ lineHeight: '1.8', letterSpacing: '0.5px' }}>
      {words.map((word, index) => {
        if (syllableMode && phonicsMode) {
          return <PhonicsSyllableWord key={index} text={word} />;
        } else if (syllableMode) {
          return <SyllableWord key={index} text={word} />;
        } else if (phonicsMode) {
          return <PhonicsWord key={index} text={word} />;
        }
        return null;
      })}
    </div>
  );
};
