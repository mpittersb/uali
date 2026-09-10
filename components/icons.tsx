import {
  CalendarCheck,
  MessageCircleQuestion,
  Handshake,
  Clock,
  MessageCircle,
  CalendarSync,
  UserCheck,
  Bell,
  type LucideProps,
} from 'lucide-react';

/**
 * Set de iconos de línea del proyecto: Lucide, 24px, trazo 1.5, un solo
 * estilo en toda la página (§7 LANDING-DENTAL.md). Heredan color por
 * currentColor, igual que el set anterior.
 */
const defaults: LucideProps = {
  size: 24,
  strokeWidth: 1.5,
  'aria-hidden': true,
};

export function IconCalendarCheck(props: LucideProps) {
  return <CalendarCheck {...defaults} {...props} />;
}

export function IconMessageQuestion(props: LucideProps) {
  return <MessageCircleQuestion {...defaults} {...props} />;
}

export function IconHandoff(props: LucideProps) {
  return <Handshake {...defaults} {...props} />;
}

export function IconClock(props: LucideProps) {
  return <Clock {...defaults} {...props} />;
}

export function IconMessageCircle(props: LucideProps) {
  return <MessageCircle {...defaults} {...props} />;
}

export function IconCalendarSync(props: LucideProps) {
  return <CalendarSync {...defaults} {...props} />;
}

export function IconUserCheck(props: LucideProps) {
  return <UserCheck {...defaults} {...props} />;
}

export function IconBell(props: LucideProps) {
  return <Bell {...defaults} {...props} />;
}
