import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const user = await login(email, password);
      navigate(user.role === "admin" ? "/dashboard" : "/my-fields");
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-earth-700">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiPjxwYXRoIGQ9Ik0wIDQwTDQwIDBIMjBMMCAyMHoiLz48cGF0aCBkPSJNMjAgNDBMNDAgMjBWMzBMMzAgNDB6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
        <div className="relative flex items-center justify-center p-12 w-full">
          <div className="max-w-md text-white">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-12 w-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-2xl">
                🌾
              </div>
              <div>
                <h1 className="text-3xl font-bold">SmartSeason</h1>
                <p className="text-brand-100 text-sm">
                  Field Monitoring System
                </p>
              </div>
            </div>
            <blockquote className="text-lg text-brand-50 leading-relaxed italic">
              "Monitor your fields, track crop progress, and make data-driven
              decisions for a better harvest season."
            </blockquote>
            <div className="mt-8 flex gap-2">
              <div className="h-1 w-8 rounded-full bg-white/40" />
              <div className="h-1 w-4 rounded-full bg-white/20" />
              <div className="h-1 w-4 rounded-full bg-white/20" />
            </div>
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex-1 flex items-center justify-center p-8 bg-surface-secondary">
        <div className="w-full max-w-sm">
          <div className="lg:hidden text-center mb-8">
            <div className="h-12 w-12 rounded-xl bg-brand-600 flex items-center justify-center text-2xl mx-auto mb-3">
              🌾
            </div>
            <h1 className="text-2xl font-bold text-text-primary">
              SmartSeason
            </h1>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-text-primary mb-1">
              Welcome back
            </h2>
            <p className="text-text-tertiary">
              Sign in to your account to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-danger-50 border border-danger-100 text-danger-700 px-4 py-3 rounded-xl text-sm font-medium">
                {error}
              </div>
            )}

            <Input
              label="Email address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@smartseason.com"
              required
              autoFocus
            />

            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            <Button
              type="submit"
              isLoading={isLoading}
              className="w-full"
              size="lg"
            >
              Sign in
            </Button>
          </form>

          <div className="mt-8 p-5 bg-surface-primary rounded-xl border border-border-primary">
            <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wider mb-3">
              Demo Credentials
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Admin</span>
                <code className="text-xs bg-surface-tertiary px-2 py-0.5 rounded-md font-mono text-text-primary">
                  admin@smartseason.com
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Agent</span>
                <code className="text-xs bg-surface-tertiary px-2 py-0.5 rounded-md font-mono text-text-primary">
                  bob@smartseason.com
                </code>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-secondary">Password</span>
                <code className="text-xs bg-surface-tertiary px-2 py-0.5 rounded-md font-mono text-text-primary">
                  password123
                </code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
