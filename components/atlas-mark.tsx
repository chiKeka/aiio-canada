import Image from 'next/image';

export function AtlasMark({ size = 36 }: { size?: number }) {
  return (
    <Image
      src="/bruno-mark.svg"
      width={size}
      height={size}
      alt=""
      unoptimized
      aria-hidden="true"
      className="block shrink-0"
    />
  );
}
