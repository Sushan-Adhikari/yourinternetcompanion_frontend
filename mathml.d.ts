// React knows the tags of MathML, but its types do not have them yet.
import type { HTMLAttributes, DetailedHTMLProps } from 'react';

type Tag = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & { display?: 'block' | 'inline'; width?: string; stretchy?: 'true' | 'false' };
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements { math: Tag; mi: Tag; mo: Tag; mn: Tag; mtext: Tag; mrow: Tag; mfrac: Tag; msub: Tag; msup: Tag; munder: Tag; mspace: Tag }
  }
}
