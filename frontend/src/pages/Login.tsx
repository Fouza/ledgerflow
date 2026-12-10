import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/features/auth/useAuth";
import { apiClient } from "@/shared/api/client";

const SLOW_AFTER_MS = 4000;

type Pending = "demo" | "password" | null;

const Login = () => {
  const navigate = useNavigate();
  const { login, loginAsDemo } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending>(null);
  const [isSlow, setIsSlow] = useState(false);

  // The demo API sleeps when idle, so start waking it while the visitor reads the page.
  useEffect(() => {
    apiClient("health").catch(() => {});
  }, []);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => {
      clearTimeout(timer);
      setIsSlow(false);
    };
  }, [pending]);

  const signIn = async (kind: Exclude<Pending, null>, action: () => Promise<void>) => {
    setError(null);
    setPending(kind);
    try {
      await action();
      navigate("/entities");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setPending(null);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-bold">
            LF
          </div>
          <h1 className="text-xl font-semibold text-foreground">Sign in to LedgerFlow</h1>
          <p className="text-sm text-muted-foreground">
            Every call, note and task for a company in one timeline
          </p>
        </div>

        <div className="space-y-2">
          <Button
            className="w-full"
            disabled={pending !== null}
            onClick={() => signIn("demo", loginAsDemo)}
          >
            {pending === "demo" && <Loader2 className="animate-spin" aria-hidden />}
            Try the demo
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            No account needed. Uses sample data.
          </p>
        </div>

        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        {isSlow && (
          <p className="text-sm text-muted-foreground" role="status">
            The demo server sleeps when nobody is using it. Waking it can take up to a minute.
          </p>
        )}

        <form
          className="space-y-4 border-t border-border pt-6"
          onSubmit={(e) => {
            e.preventDefault();
            signIn("password", () => login(email, password));
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" variant="outline" className="w-full" disabled={pending !== null}>
            {pending === "password" && <Loader2 className="animate-spin" aria-hidden />}
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;
