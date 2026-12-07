function addActivitySharingControls(card, name) {
  // Share only the public title and a clean link, never participant or login data.
  const url = new URL(window.location.href);
  url.username = "";
  url.password = "";
  url.search = "";
  url.hash = "";
  url.searchParams.set("activity", name);
  const link = url.href;
  const text = `Check out ${name} at Mergington High School!`;
  const controls = document.createElement("div");
  controls.className = "activity-sharing";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", `Share ${name}`);
  const label = document.createElement("p");
  label.textContent = "Share with friends:";
  controls.appendChild(label);
  const buttons = document.createElement("div");
  buttons.className = "share-buttons";
  controls.appendChild(buttons);

  const socialLinks = [
    ["WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`],
    ["X", `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`],
  ];
  socialLinks.forEach(([platform, href]) => {
    const anchor = document.createElement("a");
    anchor.textContent = platform;
    anchor.href = href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.setAttribute("aria-label", `Share ${name} on ${platform}`);
    buttons.appendChild(anchor);
  });

  const status = document.createElement("p");
  status.className = "share-status";
  status.setAttribute("role", "status");
  const fallback = document.createElement("label");
  fallback.className = "share-link-fallback hidden";
  fallback.textContent = "Select and copy this link:";
  const input = document.createElement("input");
  input.type = "text";
  input.readOnly = true;
  input.value = link;
  input.addEventListener("click", () => input.select());
  fallback.appendChild(input);
  const showFallback = (message) => {
    status.textContent = message;
    fallback.classList.remove("hidden");
    input.focus();
    input.select();
  };

  if (typeof navigator.share === "function") {
    const shareButton = document.createElement("button");
    shareButton.type = "button";
    shareButton.textContent = "Share";
    shareButton.addEventListener("click", async () => {
      try {
        await navigator.share({ title: name, text, url: link });
        status.textContent = "Activity shared.";
      } catch (error) {
        if (error.name === "AbortError") {
          status.textContent = "Sharing canceled.";
        } else {
          showFallback("Sharing is unavailable. Copy the link below or use a social button.");
        }
      }
    });
    buttons.appendChild(shareButton);
  }

  const copyButton = document.createElement("button");
  copyButton.type = "button";
  copyButton.textContent = "Copy link";
  copyButton.addEventListener("click", async () => {
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        showFallback("Automatic copying is unavailable. Copy the selected link below.");
        return;
      }
      await navigator.clipboard.writeText(link);
      fallback.classList.add("hidden");
      status.textContent = "Link copied! Send it to a friend.";
    } catch (error) {
      showFallback("The link could not be copied automatically. Copy the selected link below.");
    }
  });
  buttons.appendChild(copyButton);
  controls.append(status, fallback);
  card.appendChild(controls);
}
