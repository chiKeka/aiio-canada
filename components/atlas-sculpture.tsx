import Image from 'next/image';

export function AtlasSculpture({
  kind,
}: {
  kind: 'terrain' | 'bars' | 'layers' | 'library';
}) {
  return (
    <Image
      alt=""
      role="presentation"
      width={160}
      height={116}
      src={`/atlas/${kind}.svg`}
      unoptimized
    />
  );
}
