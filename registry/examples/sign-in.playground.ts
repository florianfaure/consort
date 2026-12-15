import type { Playground } from "@/registry/examples/types";

export const signInPlayground: Playground = {
  knobs: [],
  defaults: {},
  code() {
    return `import { SignIn } from "@/components/sign-in";

<SignIn\n  onSendCode={(email) => auth.sendCode(email)}\n  onVerify={(email, code) => auth.verify(email, code)}\n/>`;
  },
};
