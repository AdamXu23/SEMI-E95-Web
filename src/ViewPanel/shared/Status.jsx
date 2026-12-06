import React from 'react';

export default function Status({ tone = 'teal', children }) {
  return <span className={'status ' + tone}><i />{children}</span>;
}
