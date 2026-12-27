export function downloadText(filename: string, text: string, type: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = URL.createObjectURL(
    new Blob([text], { type: type + ";charset=utf-8" }),
  );
  link.click();
  // Give mobile browsers time to start reading the file.
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
