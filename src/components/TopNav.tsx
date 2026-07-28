export default function TopNav() {
  return (
    <header className="fixed top-0 left-0 right-0 z-20 backdrop-blur-md bg-surface/80 border-b border-outline-variant/20">
      <div className="max-w-md mx-auto flex items-center gap-2 px-4 py-3">
        <img src="/icon-192.png" alt="" className="w-7 h-7 rounded-md" />
        <span className="font-display font-bold text-primary text-lg">Відновлення</span>
      </div>
    </header>
  );
}
