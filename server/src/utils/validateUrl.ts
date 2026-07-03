export const validateUrl = (url: string) => {
  const urlRegex =
    /^(https?:\/\/)?([\w-]+(\.[\w-]+)+)([\w.,@?^=%&:/~+#-]*[\w@?^=%&/~+#-])?$/;
  return urlRegex.test(url);
};

export const normalizeUrl = (input: string) => {
  const url = new URL(input);

  // Lowercase protocol and hostname
  url.protocol = url.protocol.toLowerCase();
  url.hostname = url.hostname.toLowerCase();

  // Remove default ports
  if (
    (url.protocol === "https:" && url.port === "443") ||
    (url.protocol === "http:" && url.port === "80")
  ) {
    url.port = "";
  }

  // Normalize root path
  if (/^\/+$/.test(url.pathname)) {
    url.pathname = "/";
  }

  // Remove fragment
  url.hash = "";

  return url.toString();
};
