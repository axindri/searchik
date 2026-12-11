import { Icon, addCollection } from "@iconify/react";
import flatColorIcons from "@iconify-json/flat-color-icons/icons.json";
import fluentColor from "@iconify-json/fluent-color/icons.json";
import type { IconifyJSON } from "@iconify/types";

addCollection(fluentColor as IconifyJSON);
addCollection(flatColorIcons as IconifyJSON);

type FluentIconProps = {
  icon: string;
  size?: number;
  className?: string;
};

function FluentIcon({ icon, size = 28, className }: FluentIconProps) {
  return (
    <Icon
      icon={icon}
      width={size}
      height={size}
      className={className}
      aria-hidden
    />
  );
}

export function IconEditColor({ className }: { className?: string }) {
  return <FluentIcon icon="fluent-color:edit-24" className={className} />;
}

export function IconSearchColor({ className }: { className?: string }) {
  return (
    <FluentIcon icon="fluent-color:search-sparkle-24" className={className} />
  );
}

export function IconChatColor({ className }: { className?: string }) {
  return <FluentIcon icon="fluent-color:chat-24" className={className} />;
}

export function IconBellColor({ className }: { className?: string }) {
  return <FluentIcon icon="fluent-color:alert-24" className={className} />;
}

export function IconRefreshColor({ className }: { className?: string }) {
  return (
    <FluentIcon icon="fluent-color:arrow-sync-24" className={className} />
  );
}

export function IconSendColor({ className }: { className?: string }) {
  return <FluentIcon icon="fluent-color:send-24" className={className} />;
}

export function IconTrashColor({ className }: { className?: string }) {
  return (
    <FluentIcon icon="flat-color-icons:full-trash" className={className} />
  );
}

export function IconAddColor({ className }: { className?: string }) {
  return (
    <FluentIcon icon="fluent-color:add-circle-28" size={28} className={className} />
  );
}

export function IconChatFilled({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <FluentIcon icon="fluent-color:chat-28" size={size} className={className} />
  );
}

export function IconAddFilled({
  size = 28,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <FluentIcon
      icon="fluent-color:add-circle-28"
      size={size}
      className={className}
    />
  );
}

export function IconTopicsEmpty({
  size = 56,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <FluentIcon
      icon="fluent-color:bot-sparkle-24"
      size={size}
      className={className}
    />
  );
}
