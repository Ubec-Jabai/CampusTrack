"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { register } from "@/lib/api/api-auth";
import { roleHome } from "@/lib/auth/role-home";
import { DEPARTMENT_OPTIONS, isDepartment } from "@/lib/department";
import { useAuth } from "@/components/hooks/use-auth";
import type { Department } from "@/types/department";

const SUFFIX_OPTIONS = ["Jr.", "Sr.", "II", "III", "IV", "V"];

export default function RegisterPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [suffix, setSuffix] = useState("");
  const [phone, setPhone] = useState("");
  const [studentNumber, setStudentNumber] = useState("");
  const [department, setDepartment] = useState<Department | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(roleHome[user.userRole]);
    }
  }, [isLoading, user, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await register({
        firstName,
        middleName: middleName.trim() || undefined,
        lastName,
        suffix: suffix || undefined,
        phone: phone.trim() || undefined,
        studentNumber: studentNumber.trim() || undefined,
        department: department ?? undefined,
        email,
        password,
        passwordConfirmation,
      });
      setSuccessMessage(response.message || "Registration successful. Please log in.");
    } catch (cause: unknown) {
      setError(cause instanceof Error ? cause.message : "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-full flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Create an account</CardTitle>
          <CardDescription>Enter your details to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          {successMessage ? (
            <FieldGroup className="gap-5">
              <p role="status">{successMessage}</p>
              <Button onPress={() => router.replace("/login")}>Go to log in</Button>
            </FieldGroup>
          ) : (
            <form onSubmit={handleSubmit}>
              <FieldGroup className="gap-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="firstName">
                      First name{" "}
                      <span className="text-destructive" aria-hidden="true">*</span>
                    </FieldLabel>
                    <Input
                      id="firstName"
                      name="firstName"
                      type="text"
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="middleName">Middle name</FieldLabel>
                    <Input
                      id="middleName"
                      name="middleName"
                      type="text"
                      autoComplete="additional-name"
                      value={middleName}
                      onChange={(event) => setMiddleName(event.target.value)}
                      maxLength={100}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="lastName">
                      Last name{" "}
                      <span className="text-destructive" aria-hidden="true">*</span>
                    </FieldLabel>
                    <Input
                      id="lastName"
                      name="lastName"
                      type="text"
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Suffix</FieldLabel>
                    <Select
                      className="w-full"
                      selectedKey={suffix || null}
                      onSelectionChange={(key) => {
                        if (key === "none") {
                          setSuffix("");
                        } else if (typeof key === "string") {
                          setSuffix(key);
                        }
                      }}
                      placeholder="Select suffix"
                      aria-label="Suffix"
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem id="none">None</SelectItem>
                        {SUFFIX_OPTIONS.map((option) => (
                          <SelectItem key={option} id={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="phone">Phone</FieldLabel>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      maxLength={20}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="studentNumber">Student number</FieldLabel>
                    <Input
                      id="studentNumber"
                      name="studentNumber"
                      type="text"
                      value={studentNumber}
                      onChange={(event) => setStudentNumber(event.target.value)}
                      maxLength={50}
                    />
                  </Field>
                  <Field>
                    <FieldLabel>Department</FieldLabel>
                    <Select
                      className="w-full"
                      selectedKey={department ?? 0}
                      onSelectionChange={(key) => {
                        if (key === 0) {
                          setDepartment(null);
                        } else if (typeof key === "string" && isDepartment(key)) {
                          setDepartment(key);
                        }
                      }}
                      aria-label="Department"
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem id={0}>Not set</SelectItem>
                        {DEPARTMENT_OPTIONS.map((option) => (
                          <SelectItem key={option.id} id={option.id}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="email">
                      Email{" "}
                      <span className="text-destructive" aria-hidden="true">*</span>
                    </FieldLabel>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="password">
                      Password{" "}
                      <span className="text-destructive" aria-hidden="true">*</span>
                    </FieldLabel>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="passwordConfirmation">
                      Confirm password{" "}
                      <span className="text-destructive" aria-hidden="true">*</span>
                    </FieldLabel>
                    <Input
                      id="passwordConfirmation"
                      name="passwordConfirmation"
                      type="password"
                      autoComplete="new-password"
                      value={passwordConfirmation}
                      onChange={(event) => setPasswordConfirmation(event.target.value)}
                      required
                    />
                  </Field>
                </div>
                {error && <FieldError>{error}</FieldError>}
                <p className="text-center text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-medium text-foreground underline underline-offset-4 hover:text-primary"
                  >
                    Log in
                  </Link>
                </p>
                <Button type="submit" isDisabled={isSubmitting || isLoading}>
                  {isSubmitting ? "Creating account..." : "Create account"}
                </Button>
              </FieldGroup>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
