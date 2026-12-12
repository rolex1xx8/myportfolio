import * as React from "react";
import { cn } from "../utils/cn";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../utils/firebase";
import Input from "./ui/emailform/Input";
import Label from "./ui/emailform/Label";
import TextArea from "./ui/emailform/TextArea";

type Payload = { name: string; email: string; description: string };
type Status = "idle" | "sending" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Posts to the Google Apps Script webhook (Sheet row + thank-you email).
// Never throws: the Firestore save must not depend on it.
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

export function EmailForm() {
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
  };
  
  return (
    <div className="max-w-md w-full mx-auto rounded-none md:rounded-2xl p-4 md:p-8 shadow-input bg-midnight border border-pearl/20 my-4">
      <h2 className="font-bold text-xl text-pearl headingStyle text-center">
        Have you any project on your mind?
      </h2>
      <p className="text-sm max-w-sm mt-2 text-center text-pearl/80">
        Fill the below form &amp; drop your query. I will cotact you ASAP!
      </p>

      <form
        className="my-8 flex flex-col gap-4 justify-center"
        onSubmit={handleSubmit}
      >
        <LabelInputContainer className="mb-4">
          <Label htmlFor="firstname">Full name</Label>
          <Input
            id="firstname"
            placeholder="Tyler"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </LabelInputContainer>
        <LabelInputContainer className="mb-4">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            placeholder="projectmayhem@fc.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </LabelInputContainer>
        <LabelInputContainer className="mb-4">
          <Label htmlFor="description">
            Give a small decription about your project
          </Label>
          <TextArea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </LabelInputContainer>

        <button
          className="relative block w-full h-10 rounded-full bg-neon text-midnight font-bold hover:brightness-95 disabled:opacity-60 transition"
          type="submit"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending..." : <>Submit &rarr;</>}
        </button>

        {message && (
          <p
            role="status"
            className={cn(
              "text-sm text-center font-medium",
              status === "success" ? "text-neon" : "text-pearl underline decoration-wavy"
            )}
          >
            {message}
          </p>
        )}

        <div className="bg-pearl/20 my-8 h-[1px] w-full" />
      </form>
    </div>
  );
}

const LabelInputContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn("flex flex-col space-y-2 w-full", className)}>
      {children}
    </div>
  );
};
