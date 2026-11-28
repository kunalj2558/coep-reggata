import { Link } from 'react-router-dom';
import PageWrapper from '@/components/ui/PageWrapper';
import Button from '@/components/ui/Button';

export default function NotFoundPage() {
  return (
    <PageWrapper className="flex min-h-screen flex-col items-center justify-center bg-obsidian px-6">
      <p className="font-mono text-sm text-molten-gold/60">404</p>
      <h1 className="mt-4 font-cinzel text-4xl font-bold text-gradient-gold sm:text-5xl">
        Lost at Sea
      </h1>
      <p className="mt-4 max-w-md text-center text-sm text-steel">
        The page you&apos;re looking for doesn&apos;t exist — or has drifted
        beyond the finish line.
      </p>
      <Link to="/" className="mt-8">
        <Button variant="secondary">Return to Shore</Button>
      </Link>
    </PageWrapper>
  );
}
