declare namespace React {
  type ReactNode = Element | string | number | boolean | null | undefined;

  interface Element {}

  interface Attributes {
    key?: string | number;
  }

  interface FormEvent<T = Element> {
    preventDefault(): void;
    currentTarget: T;
    target: T;
  }

  type SetStateAction<S> = S | ((prevState: S) => S);
  type Dispatch<A> = (value: A) => void;
  interface MutableRefObject<T> {
    current: T;
  }

  interface JSXElementConstructor<P> {
    (props: P): Element | null;
  }
}

declare module "react" {
  export type ReactNode = React.ReactNode;
  export type FormEvent<T = React.Element> = React.FormEvent<T>;
  export type Dispatch<A> = React.Dispatch<A>;
  export type SetStateAction<S> = React.SetStateAction<S>;
  export type MutableRefObject<T> = React.MutableRefObject<T>;

  export function useState<S>(
    initialState: S | (() => S)
  ): [S, Dispatch<SetStateAction<S>>];

  export function useEffect(
    effect: () => void | (() => void),
    deps?: readonly unknown[]
  ): void;

  export function useMemo<T>(factory: () => T, deps: readonly unknown[]): T;

  export function useRef<T>(initialValue: T): MutableRefObject<T>;
}

declare module "react/jsx-runtime" {
  export default {} as unknown;
}

declare namespace JSX {
  interface Element extends React.Element {}
  interface IntrinsicElements {
    [elemName: string]: unknown;
  }
}
