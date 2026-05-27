(function () {
  const { createElement: h, useEffect, useMemo, useState } = React;

  const defaultImages = [
    {
      src: "./public/flower/manifest-placeholder.svg",
      alt: "Quiet floral study placeholder",
      width: 1200,
      height: 1500,
      tone: "Study I",
    },
  ];

  function useFlowerImages() {
    const [images, setImages] = useState(defaultImages);

    useEffect(() => {
      fetch("./public/flower/manifest.json", { cache: "no-store" })
        .then((response) => (response.ok ? response.json() : []))
        .then((items) => {
          if (Array.isArray(items) && items.length) {
            setImages(items);
          }
        })
        .catch(() => setImages(defaultImages));
    }, []);

    return images;
  }

  function useWorksConfig() {
    const [worksConfig, setWorksConfig] = useState(null);

    useEffect(() => {
      fetch("./public/flower/works.json", { cache: "no-store" })
        .then((response) => (response.ok ? response.json() : null))
        .then((items) => {
          if (Array.isArray(items)) setWorksConfig(items);
        })
        .catch(() => setWorksConfig(null));
    }, []);

    return worksConfig;
  }

  function useRevealAnimation() {
    useEffect(() => {
      const elements = Array.from(document.querySelectorAll(".reveal"));
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.16 }
      );

      elements.forEach((element) => observer.observe(element));
      return () => observer.disconnect();
    }, []);
  }

  function buildWorks(images, worksConfig) {
    if (!images.length || images[0].src.includes("placeholder")) {
      return [{ title: "Composition 01", images, cover: images[0] }];
    }

    const requestedGroups = worksConfig || [
      { photos: [49, 50, 7, 8], name: "5 Roses Bouquet", price: "$36" },
      { photos: [51, 52], name: "White Orchid Bouquet", price: "$42" },
      { photos: [5, 6], name: "Round Rose Bouquet", price: "$45" },
      { photos: [12, 16], name: "Soft Pink Roses", price: "$58" },
      { photos: [13, 14, 15], name: "Yellow Rose Bouquet", price: "$36" },
      { photos: [26, 27, 28], name: "Pink Carnation Bouquet", price: "$48" },
      { photos: [29, 30, 31, 10], name: "Blush Garden Bouquet", price: "$68" },
      { photos: [43, 44], name: "Red Kraft Bouquet", price: "$36" },
    ];
    const excluded = new Set([11, 32, 33, 55, 56]);
    const naturalRanges = [
      [1, 6],
      [7, 8],
      [9, 16],
      [17, 19],
      [20, 23],
      [24, 34],
      [35, 36],
      [37, 44],
      [45, 46],
      [47, 52],
      [53, 56],
      [57, 58],
    ];
    const used = new Set(excluded);
    const fallbackPrices = ["$25", "$36", "$42", "$48", "$58", "$68", "$78", "$88"];
    const shouldAutoFillWorks = !worksConfig;

    const makeWork = (workConfig, index) => {
      const numbers = Array.isArray(workConfig) ? workConfig : workConfig.numbers;
      const photoNumbers = numbers || workConfig.photos || [];
      const group = photoNumbers
        .filter((number) => !excluded.has(number))
        .map((number) => images[number - 1])
        .filter(Boolean);

      group.forEach((image) => {
        const number = images.indexOf(image) + 1;
        used.add(number);
      });

      return {
        title: workConfig.name || `Seasonal Bouquet ${String(index + 1).padStart(2, "0")}`,
        price: workConfig.price || fallbackPrices[index % fallbackPrices.length],
        images: group,
        cover: group[0],
      };
    };

    const works = requestedGroups
      .map((workConfig, index) =>
        makeWork({ ...workConfig, photos: [...new Set(workConfig.photos || workConfig.numbers)] }, index)
      )
      .filter((work) => work.images.length);

    if (shouldAutoFillWorks) {
      naturalRanges.forEach(([start, end]) => {
        const numbers = [];
        for (let number = start; number <= end; number += 1) {
          if (!used.has(number)) numbers.push(number);
        }

        if (numbers.length) {
          works.push(makeWork(numbers, works.length));
        }
      });
    }

    return works
      .map((work, index) => {
        return {
          title: work.title,
          price: work.price,
          images: work.images,
          cover: work.cover,
        };
      })
      .filter((work) => work.images.length);
  }

  function Nav() {
    const links = [
      ["Works", "#gallery"],
      ["About", "#about"],
      ["Contact", "#contact"],
    ];

    return h(
      "header",
      {
        className: "site-header",
      },
      h(
        "nav",
        {
          className: "nav",
        },
        h(
          "a",
          {
            href: "#top",
            className: "brand",
          },
          "Alice Floral"
        ),
        h(
          "div",
          { className: "nav-links" },
          links.map(([label, href]) =>
            h(
              "a",
              {
                key: href,
                href,
                className: "",
              },
              label
            )
          )
        )
      )
    );
  }

  function ImageFigure({ image, className, label }) {
    const ratio = image.width && image.height ? `${image.width} / ${image.height}` : "4 / 5";

    return h(
      "figure",
      { className: `image-figure reveal ${className || ""}` },
      h(
        "div",
        {
          className: "image-shell",
          style: { aspectRatio: ratio },
        },
        h("img", {
          src: image.src,
          alt: image.alt || "Floral composition",
          loading: "lazy",
          width: image.width || 1200,
          height: image.height || 1500,
          className: "flower-image",
        })
      ),
      label &&
        h(
          "figcaption",
          {
            className: "caption",
          },
          h("span", null, label),
          h("span", null, image.tone || "Floral Object")
        )
    );
  }

  function WorkCard({ work, onOpen }) {
    return h(
      "button",
      {
        type: "button",
        className: "work-card",
        onClick: () => onOpen(work),
      },
      h(
        "span",
        { className: "image-shell work-cover" },
        h("img", {
          src: work.cover.src,
          alt: work.cover.alt || work.title,
          loading: "lazy",
          width: work.cover.width || 1200,
          height: work.cover.height || 1500,
          className: "flower-image",
        })
      ),
      h(
        "span",
        { className: "caption work-caption" },
        h("span", null, work.title),
        h("span", null, work.price)
      )
    );
  }

  function WorkModal({ work, onClose }) {
    const [selected, setSelected] = useState(0);

    useEffect(() => {
      if (!work) return undefined;

      setSelected(0);
      document.body.classList.add("modal-open");
      const onKeyDown = (event) => {
        if (event.key === "Escape") onClose();
      };
      window.addEventListener("keydown", onKeyDown);

      return () => {
        document.body.classList.remove("modal-open");
        window.removeEventListener("keydown", onKeyDown);
      };
    }, [work, onClose]);

    if (!work) return null;

    const image = work.images[selected] || work.images[0];

    return h(
      "div",
      {
        className: "modal-backdrop",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": work.title,
        onClick: onClose,
      },
      h(
        "div",
        {
          className: "modal-panel",
          onClick: (event) => event.stopPropagation(),
        },
        h(
          "div",
          { className: "modal-header" },
          h(
            "div",
            null,
            h("p", { className: "eyebrow modal-eyebrow" }, work.title),
            h("h3", { className: "modal-title" }, work.price)
          ),
          h(
            "button",
            {
              type: "button",
              className: "modal-close",
              "aria-label": "Close",
              onClick: onClose,
            },
            "Close"
          )
        ),
        h(
          "div",
          { className: "modal-body" },
          h(
            "div",
            { className: "modal-main-image" },
            h("img", {
              src: image.src,
              alt: image.alt || work.title,
              width: image.width || 1200,
              height: image.height || 1500,
            })
          ),
          h(
            "div",
            { className: "modal-thumbs" },
            work.images.map((item, index) =>
              h(
                "button",
                {
                  type: "button",
                  key: item.src,
                  className: `thumb-button ${selected === index ? "is-active" : ""}`,
                  onClick: () => setSelected(index),
                  "aria-label": `${work.title} photo ${index + 1}`,
                },
                h("img", {
                  src: item.src,
                  alt: item.alt || `${work.title} photo ${index + 1}`,
                  loading: "lazy",
                  width: item.width || 600,
                  height: item.height || 800,
                })
              )
            )
          )
        )
      )
    );
  }

  function Hero({ images }) {
    const heroImage =
      images.find((image) => image.src.includes("img-7406")) || images[0] || defaultImages[0];

    return h(
      "section",
      {
        id: "top",
        className: "hero section-inner",
      },
      h(
        "div",
        { className: "hero-copy reveal" },
        h(
          "p",
          {
            className: "eyebrow",
          },
          "Floral art studio"
        ),
        h(
          "h1",
          {
            className: "hero-title",
          },
          "Alice Floral"
        ),
        h(
          "p",
          {
            className: "hero-text",
          },
          "Fresh bouquets made in Markham. Pick-up available."
        ),
        h(
          "a",
          {
            href: "#contact",
            className: "button",
          },
          "Contact studio"
        )
      ),
      h(ImageFigure, {
        image: heroImage,
        className: "hero-figure",
      })
    );
  }

  function Gallery({ images, worksConfig }) {
    const works = useMemo(() => buildWorks(images, worksConfig), [images, worksConfig]);
    const [activeWork, setActiveWork] = useState(null);

    return h(
      "section",
      { id: "gallery", className: "gallery-section" },
      h(
        "div",
        { className: "section-inner" },
        h(
          "div",
          { className: "gallery-intro reveal" },
          h("h2", { className: "section-title" }, "All works"),
          h(
            "p",
            { className: "section-copy" },
            "Choose a bouquet and contact the studio to order."
          )
        ),
        h(
          "div",
          {
            className: "gallery-grid simple-gallery",
          },
          works.map((work) =>
            h(WorkCard, {
              key: work.title,
              work,
              onOpen: setActiveWork,
            })
          )
        ),
        h(WorkModal, { work: activeWork, onClose: () => setActiveWork(null) })
      )
    );
  }

  function About() {
    return h(
      "section",
      { id: "about", className: "about-section" },
      h(
        "div",
        { className: "about-grid section-inner" },
        h(
          "p",
          { className: "eyebrow reveal" },
          "About"
        ),
        h(
          "div",
          { className: "reveal" },
          h(
            "p",
            { className: "about-statement" },
            "Small-batch bouquets for pick-up, gifts, and simple occasions."
          ),
          h(
            "div",
            { className: "about-columns" },
            h("p", null, "Alice Floral is a small floral studio based in Markham."),
            h("p", null, "Bouquets are made in limited quantities. For custom colors or sizes, contact the studio before ordering.")
          )
        )
      )
    );
  }

  function Contact() {
    return h(
      "section",
      { id: "contact", className: "contact-section" },
      h(
        "div",
        { className: "contact-grid section-inner" },
        h(
          "div",
          { className: "reveal" },
          h("h2", { className: "contact-title" }, "Contact to order or ask about availability."),
          h(
            "a",
            {
              href: "mailto:hello@alicefloral.studio?subject=Floral%20commission",
              className: "button",
            },
            "Email the studio"
          )
        ),
        h(
          "div",
          { className: "contact-details reveal" },
          h("p", null, "Pick-up available in Markham."),
          h("p", null, "Detailed pick-up address is shared after contact."),
          h("p", null, "Delivery may be arranged by request."),
          h("p", null, "WeChat: aaliceflower"),
          h("p", { className: "email-note" }, "hello@alicefloral.studio")
        )
      )
    );
  }

  function App() {
    const images = useFlowerImages();
    const worksConfig = useWorksConfig();
    useRevealAnimation();

    return h(
      React.Fragment,
      null,
      h(Nav),
      h("main", null, h(Hero, { images }), h(Gallery, { images, worksConfig }), h(About), h(Contact)),
      h(
        "footer",
        { className: "footer" },
        h("div", { className: "footer-inner section-inner" },
          h("span", null, "Alice Floral"),
          h("span", null, "Seasonal floral art")
        )
      )
    );
  }

  ReactDOM.createRoot(document.getElementById("root")).render(h(App));
})();
