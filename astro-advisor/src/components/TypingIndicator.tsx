import { Cloud } from "lucide-react";

const TypingIndicator = () => {
  return (
    <div className="flex gap-4 animate-fade-in">
      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
        <Cloud className="w-4 h-4 text-foreground" />
      </div>

      {/* Typing dots */}
      <div className="bg-secondary rounded-2xl px-4 py-3">
        <div className="flex gap-1.5 items-center h-5">
          <span className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-typing" />
          <span
            className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-typing"
            style={{ animationDelay: "0.2s" }}
          />
          <span
            className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-typing"
            style={{ animationDelay: "0.4s" }}
          />
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;