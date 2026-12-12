import * as React from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import Input from "./ui/emailform/Input";
import Label from "./ui/emailform/Label";
import TextArea from "./ui/emailform/TextArea";

type Payload = { name: string; email: string; description: string };
type Status = "idle" | "sending" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendToSheet(payload: Payload): Promise<void> {
  const url = import.meta.env.VITE_SHEETS_WEBHOOK_URL as string | undefined;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("Sheet webhook failed: ", err);
  }
}

export function EmailForm({ onClose }: { onClose?: () => void }) {
  const [fullName, setFullName] = React.useState<string>("");
  const [email, setEmail] = React.useState<string>("");
  const [description, setDescription] = React.useState<string>("");
  const [status, setStatus] = React.useState<Status>("idle");
  const [message, setMessage] = React.useState<string>("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;

    const payload: Payload = {
      name: fullName.trim(),
      email: email.trim(),
      description: description.trim(),
    };

    if (!payload.name || !payload.email || !payload.description) {
      setStatus("error");
      setMessage("Please fill in all fields.");
      return;
    }
    if (!EMAIL_RE.test(payload.email)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("sending");
    setMessage("");
    try {
      await addDoc(collection(db, "MyRequestData"), payload);
    } catch (err) {
      console.error("Error adding document: ", err);
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
      return;
    }

    await sendToSheet(payload);
    setStatus("success");
    setMessage("Thanks! Your message was sent. Check your inbox for a confirmation.");
    setFullName("");
    setEmail("");
    setDescription("");
    if (onClose) {
      setTimeout(() => onClose(), 2500);
    }
  };

  return (
    <div className="w-full">
      <h2 className="font-extrabold text-2xl sm:text-3xl text-[#F4F4F6] headingStyle tracking-tight text-center">
        Have you any project on your mind?
      </h2>
      <p className="text-sm max-w-sm mx-auto mt-2 text-center text-[#F4F4F6]/75 font-normal paraStyle">
        Fill the below form &amp; drop your query. I will cotact you ASAP!
      </p>

      <form
        className="mt-8 flex flex-col gap-5"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="firstname" className="text-xs font-mono font-semibold uppercase tracking-wider text-[#F4F4F6]/80">
            Full name
          </Label>
          <Input
            id="firstname"
            placeholder="Tyler"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="bg-[#101010] border-white/15 text-[#F4F4F6] placeholder:text-white/30 rounded-xl px-4 py-3 focus:border-[#B9F12F] focus:ring-1 focus:ring-[#B9F12F]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="text-xs font-mono font-semibold uppercase tracking-wider text-[#F4F4F6]/80">
            Email Address
          </Label>
          <Input
            id="email"
            placeholder="projectmayhem@fc.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-[#101010] border-white/15 text-[#F4F4F6] placeholder:text-white/30 rounded-xl px-4 py-3 focus:border-[#B9F12F] focus:ring-1 focus:ring-[#B9F12F]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="description" className="text-xs font-mono font-semibold uppercase tracking-wider text-[#F4F4F6]/80">
            Give a small decription about your project
          </Label>
          <TextArea
            id="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-[#101010] border-white/15 text-[#F4F4F6] placeholder:text-white/30 rounded-xl p-4 focus:border-[#B9F12F] focus:ring-1 focus:ring-[#B9F12F]"
          />
        </div>

        {message && (
          <p
            className={`text-xs font-mono text-center ${
              status === "error" ? "text-red-400" : "text-[#B9F12F]"
            }`}
          >
            {message}
          </p>
        )}

        <button
          className="mt-2 w-full rounded-full py-4 px-6 font-bold text-sm tracking-wider uppercase bg-[#B9F12F] text-[#101010] hover:bg-[#cbfb45] transition-all duration-300 cursor-pointer shadow-[0_0_20px_rgba(185,241,47,0.3)] disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#B9F12F] hover:scale-[1.02] active:scale-[0.98]"
          type="submit"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending..." : "Submit \u2192"}
        </button>
      </form>
    </div>
  );
}

export default EmailForm;
