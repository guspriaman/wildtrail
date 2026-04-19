declare module "bcryptjs" {
  export function genSalt(rounds?: number): Promise<string>;
  export function hash(data: string, salt: string | number): Promise<string>;
  export function compare(data: string, encrypted: string): Promise<boolean>;
}

declare module "jsonwebtoken" {
  export function sign(
    payload: string | object | Buffer,
    secretOrPrivateKey: string,
    options?: { expiresIn?: string | number }
  ): string;

  export function verify(token: string, secretOrPublicKey: string): unknown;
}

declare module "cookie" {
  export function parse(
    cookieHeader: string
  ): Record<string, string | undefined>;

  export function serialize(
    name: string,
    value: string,
    options?: {
      httpOnly?: boolean;
      secure?: boolean;
      sameSite?: "lax" | "strict" | "none";
      path?: string;
      maxAge?: number;
    }
  ): string;
}

declare module "nodemailer" {
  interface SendMailOptions {
    from?: string;
    to: string;
    subject: string;
    html: string;
  }

  interface Transporter {
    sendMail(options: SendMailOptions): Promise<unknown>;
  }

  export function createTransport(options: unknown): Transporter;

  const nodemailer: {
    createTransport: typeof createTransport;
  };

  export default nodemailer;
}

declare module "crypto" {
  interface RandomBytesResult {
    toString(encoding: string): string;
  }

  interface Hash {
    update(data: string | Uint8Array): Hash;
    digest(encoding: string): string;
  }

  export function randomBytes(size: number): RandomBytesResult;
  export function createHash(algorithm: string): Hash;

  const crypto: {
    randomBytes: typeof randomBytes;
    createHash: typeof createHash;
  };

  export default crypto;
}

declare module "fs/promises" {
  export function writeFile(path: string, data: Uint8Array): Promise<void>;
}

declare module "path" {
  export function join(...paths: string[]): string;

  const path: {
    join: typeof join;
  };

  export default path;
}

declare module "fs" {
  export function existsSync(path: string): boolean;
  export function unlinkSync(path: string): void;
  export function mkdirSync(
    path: string,
    options?: { recursive?: boolean }
  ): string | undefined;
  export function writeFileSync(path: string, data: Uint8Array): void;

  const fs: {
    existsSync: typeof existsSync;
    unlinkSync: typeof unlinkSync;
    mkdirSync: typeof mkdirSync;
    writeFileSync: typeof writeFileSync;
  };

  export default fs;
}

declare module "react-icons/fa" {
  export function FaThumbsUp(props?: { size?: number }): JSX.Element;
}

declare module "react-icons/fi" {
  interface IconProps {
    size?: number;
    className?: string;
  }

  export function FiMenu(props?: IconProps): JSX.Element;
  export function FiX(props?: IconProps): JSX.Element;
  export function FiSearch(props?: IconProps): JSX.Element;
  export function FiHome(props?: IconProps): JSX.Element;
  export function FiFileText(props?: IconProps): JSX.Element;
  export function FiPlusCircle(props?: IconProps): JSX.Element;
  export function FiUser(props?: IconProps): JSX.Element;
  export function FiChevronDown(props?: IconProps): JSX.Element;
  export function FiMessageSquare(props?: IconProps): JSX.Element;
  export function FiHeart(props?: IconProps): JSX.Element;
  export function FiTag(props?: IconProps): JSX.Element;
  export function FiGrid(props?: IconProps): JSX.Element;
  export function FiImage(props?: IconProps): JSX.Element;
  export function FiArrowRight(props?: IconProps): JSX.Element;
  export function FiPlay(props?: IconProps): JSX.Element;
  export function FiStar(props?: IconProps): JSX.Element;
  export function FiUsers(props?: IconProps): JSX.Element;
  export function FiCopy(props?: IconProps): JSX.Element;
  export function FiEdit(props?: IconProps): JSX.Element;
  export function FiEdit2(props?: IconProps): JSX.Element;
  export function FiEye(props?: IconProps): JSX.Element;
  export function FiEyeOff(props?: IconProps): JSX.Element;
  export function FiTrash(props?: IconProps): JSX.Element;
  export function FiTrash2(props?: IconProps): JSX.Element;
}

declare module "jodit-react" {
  interface JoditEditorProps {
    value?: string;
    onChange?: (value: string) => void;
    config?: unknown;
  }

  export default function JoditEditor(
    props: JoditEditorProps
  ): JSX.Element;
}

declare module "react-select" {
  interface SelectProps<Option> {
    isMulti?: boolean;
    options?: Option[];
    value?: Option | Option[] | null;
    onChange?: (value: Option | readonly Option[] | null) => void;
  }

  export default function Select<Option = unknown>(
    props: SelectProps<Option>
  ): JSX.Element;
}

declare module "@tinymce/tinymce-react" {
  interface TinyEditorInit {
    height?: number;
    menubar?: boolean;
    skin?: boolean;
    content_css?: boolean;
    plugins?: string[];
    toolbar?: string;
  }

  interface EditorProps {
    apiKey?: string;
    value?: string;
    init?: TinyEditorInit;
    onEditorChange?: (value: string) => void;
    onInit?: (event: unknown, editor: unknown) => void;
  }

  export function Editor(props: EditorProps): JSX.Element;
}

declare module "mysql2/promise" {
  export interface Pool {
    query<T = unknown>(sql: string, params?: unknown[]): Promise<[T, unknown]>;
  }

  export function createPool(config: {
    host: string;
    user: string;
    password: string;
    database: string;
    waitForConnections?: boolean;
    connectionLimit?: number;
    queueLimit?: number;
  }): Pool;

  const mysql: {
    createPool: typeof createPool;
  };

  export default mysql;
}
