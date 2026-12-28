import { useState } from 'react';
import { ChannelLink, sanitizeExternalUrl } from '../data/links';

interface ChannelCardProps {
  channel: ChannelLink;
  onConfigure: (channelId: string) => void;
}

export function ChannelCard({ channel, onConfigure }: ChannelCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const safeHref = sanitizeExternalUrl(channel.url);

  const inner = (
    <div className="relative aspect-[3/1] w-full overflow-hidden rounded-[14px] bg-neutral-900 shadow-[0_10px_28px_rgba(0,0,0,0.38)]">
      {!imageFailed ? (
        <img
          src={channel.imageUrl}
          alt={channel.title}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className={`h-full w-full object-cover object-center ${
            channel.disabled
              ? 'select-none'
              : 'transition-transform duration-200 ease-out group-hover:scale-[1.02]'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-neutral-800 px-6 text-center">
          <span className="text-lg font-bold tracking-wide text-white">
            {channel.title}
          </span>
        </div>
      )}
    </div>
  );

  if (channel.disabled) {
    return (
      <div
        aria-disabled="true"
        aria-label={channel.title}
        className="pointer-events-none block w-full select-none rounded-[14px]"
      >
        {inner}
      </div>
    );
  }

  const className =
    'group block w-full cursor-pointer rounded-[14px] transition-transform duration-150 ease-out hover:scale-[1.015] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

  if (safeHref) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={channel.title}
        className={className}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onConfigure(channel.id)}
      aria-label={`Configurar link de ${channel.title}`}
      className={className}
    >
      {inner}
    </button>
  );
}
