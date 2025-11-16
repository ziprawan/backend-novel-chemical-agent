export function isUsernameValid(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if ((char < "a" || char > "z") && (char < "A" || char > "Z") && (char < "0" || char > "9") && char !== "_") {
      return false;
    }
  }

  return true;
}
