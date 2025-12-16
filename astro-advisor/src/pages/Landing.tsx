import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Cloud, ArrowRight, MessageSquare, Zap, Globe } from "lucide-react";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen brand-gradient flex flex-col items-center justify-center p-8">
      {/* Main content */}
      <div className="max-w-2xl w-full text-center animate-fade-in">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
            <Cloud className="w-10 h-10 text-white" />
          </div>
        </div>

        {/* App Name */}
        <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
          Weatherly AI
        </h1>

        {/* Tagline */}
        <p className="text-xl text-white/90 mb-6">
          Your AI-powered conversational weather assistant
        </p>

        {/* Description */}
        <p className="text-white/75 mb-10 leading-relaxed max-w-lg mx-auto text-lg">
          Ask weather questions in natural language and get instant, intelligent responses. 
          Whether you need today's forecast or want to plan for next week, 
          Weatherly AI has you covered.
        </p>

        {/* Features */}
        <div className="flex flex-wrap justify-center gap-4 mb-10">
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
            <MessageSquare className="w-4 h-4 text-white" />
            <span className="text-sm text-white">Natural Language</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
            <Zap className="w-4 h-4 text-white" />
            <span className="text-sm text-white">Instant Responses</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
            <Globe className="w-4 h-4 text-white" />
            <span className="text-sm text-white">Global Coverage</span>
          </div>
        </div>

        {/* CTA Button */}
        <Button
          size="lg"
          onClick={() => navigate("/app")}
          className="px-8 py-6 text-lg bg-white text-primary hover:bg-white/90 font-semibold shadow-lg"
        >
          Get Started
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>

      {/* Footer */}
      <p className="absolute bottom-6 text-white/50 text-sm">
        Built with React & AI
      </p>
    </div>
  );
};

export default Landing;