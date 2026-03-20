type AuthStatusProps = {
  error?: string;
  notice?: string;
};

export function AuthStatus({ error, notice }: AuthStatusProps) {
  if (!error && !notice) {
    return null;
  }

  return (
    <div
      className={`rounded-2xl px-4 py-3 text-sm ${
        error
          ? "bg-destructive/10 text-destructive"
          : "bg-accent text-muted-foreground"
      }`}
    >
      {error ?? notice}
    </div>
  );
}
