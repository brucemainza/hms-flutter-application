import React, { useId, useState } from "react"; // <-- Import useState here
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function LoginComponent() {
  const id = useId();
  const [rememberMe, setRememberMe] = useState(false);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Sign in</Button>
      </DialogTrigger>
      <DialogContent>
        <div className="flex flex-col items-center gap-2">
          <DialogHeader>
            <DialogTitle className="sm:text-center">Welcome back!</DialogTitle>
            <DialogDescription className="sm:text-center">
              Log in to continue your hostel search and manage your
              applications.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form className="space-y-5">
          <div className="space-y-4">
            <div className="*:not-first:mt-2">
              <Label htmlFor={`${id}-email`}>Email</Label>
              <Input
                id={`${id}-email`}
                placeholder="hi@yourcompany.com"
                type="email"
                required
              />
            </div>
            <div className="*:not-first:mt-2">
              <Label htmlFor={`${id}-password`}>Password</Label>
              <Input
                id={`${id}-password`}
                placeholder="Enter your password"
                type="password"
                required
              />
            </div>
          </div>
          <div className="flex justify-between gap-2">
            <div className="flex items-center gap-2">
              <Checkbox
                id={`${id}-remember`}
                // 👇 PASS STATE AND HANDLER AS PROPS
                checked={rememberMe}
                onCheckedChange={setRememberMe}
              />{" "}
              <Label
                htmlFor={`${id}-remember`}
                className="font-normal text-muted-foreground"
              >
                Remember me{" "}
              </Label>
            </div>
            <a className=" text-sm underline hover:no-underline" href="#">
              Forgot password?
            </a>
          </div>
          <Button type="button" className="w-full">
            Sign in
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Don't have an account?{" "}
          <a className="underline hover:no-underline" href="#">
            Sign up
          </a>
          .
        </p>
      </DialogContent>
    </Dialog>
  );
}
