import { useState } from "react";
import { Shield, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) {
      toast({ title: "Missing Fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = isLogin
        ? await api.login(email, password)
        : await api.register(email, password, name);

      localStorage.setItem("cp_token", res.token);
      localStorage.setItem("cp_user", JSON.stringify(res.user));
      toast({ title: isLogin ? "Welcome Back!" : "Account Created!", description: `Signed in as ${res.user.name}` });

      // Navigate based on role
      window.location.href = res.user.role === 'admin' ? "/active-issues" : "/";
    } catch (err: any) {
      toast({ title: isLogin ? "Login Failed" : "Signup Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-8 w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto">
            <Shield className="w-7 h-7 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            {isLogin ? "Welcome Back" : "Create an Account"}
          </h1>
          <p className="text-sm text-slate-500">
            {isLogin ? "Sign in to continue" : "Join the Civic Pulse DAO"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {!isLogin && (
            <Input
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 h-11"
            />
          )}
          <Input
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 h-11"
          />
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 h-11"
          />
          <Button type="submit" disabled={loading} className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-medium">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            {isLogin ? "Sign In" : "Sign Up"}
          </Button>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-primary hover:underline"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>

        {isLogin && (
          <p className="text-xs text-center text-slate-500 pt-2">
            Test account: <span className="text-slate-900 font-mono font-medium">admin@civicpulse.dao</span> / <span className="text-slate-900 font-mono font-medium">password123</span>
          </p>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
