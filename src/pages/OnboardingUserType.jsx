import React from "react";
import { Button } from "../components/ui/button";
import RadioCard from "../components/RadioCard";

export default function OnboardingUserType() {
  return (
    <div className="flex flex-col justify-center items-center h-screen mx-auto max-w-md px-6 ">
      <div>
        <h1 className="text-2xl text-center font-semibold mb-2 ">
          Let's get started!
        </h1>
        <p className="text-sm/4 text-center text-muted-foreground">
          {" "}
          Choose the option that best describes you to customize your
          experience.
        </p>
      </div>
      <div className="bg-card my-6">
        <RadioCard />
      </div>
      <Button type="button" className="w-full h-12 text-md" href="">
        Continue
      </Button>
    </div>
  );
}
