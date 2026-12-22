import type { Element, ElementContent, Root } from "hast";
import { fromHtmlIsomorphic } from "hast-util-from-html-isomorphic";
import { toText } from "hast-util-to-text";
import { SKIP, visitParents } from "unist-util-visit-parents";
import type katexType from "katex";

/** Shared KaTeX options: untrusted input stays inert and expansion is bounded. */
export const MERLIN_MATH_OPTIONS = {
  trust: false,
  maxExpand: 1000,
  maxSize: 10,
  strict: "warn",
  output: "htmlAndMathml",
  minRuleThickness: 0.05,
} as const;

export const MATH_SCROLL_LABEL = "Rumus matematika, geser ke samping untuk melihat penuh";

function texErrorNode(tex: string): Element {
  return {
    type: "element",
    tagName: "code",
    properties: { className: ["tex-error"] },
    children: [{ type: "text", value: tex }],
  };
}

/**
 * Rehype plugin replacing remark-math `<code>` nodes with KaTeX markup.
 * Invalid TeX (katex.ParseError or any other failure) renders as `<code class="tex-error">`.
 */
export function createRehypeMerlinMath(katex: typeof katexType) {
  // unified attacher: called once with no options, returns the tree transformer.
  return function rehypeMerlinMath() {
    return function transform(tree: Root) {
    visitParents(tree, "element", (element: Element, parents) => {
      const classes = Array.isArray(element.properties?.className)
        ? (element.properties.className as string[])
        : [];
      const languageMath = classes.includes("language-math");
      const mathDisplay = classes.includes("math-display");
      const mathInline = classes.includes("math-inline");
      if (!languageMath && !mathDisplay && !mathInline) return;

      let parent = parents[parents.length - 1] as Element | Root | undefined;
      let scope: Element = element;
      let displayMode = mathDisplay;

      // Fenced ```math blocks produce <pre><code class="language-math">; replace the <pre>.
      if (
        element.tagName === "code" &&
        languageMath &&
        parent &&
        parent.type === "element" &&
        parent.tagName === "pre"
      ) {
        scope = parent as Element;
        parent = parents[parents.length - 2] as Element | Root | undefined;
        displayMode = true;
      }

      if (!parent || !("children" in parent)) return;
      const tex = toText(scope, { whitespace: "pre" });
      let content: ElementContent[];
      try {
        const html = katex.renderToString(tex, {
          ...MERLIN_MATH_OPTIONS,
          displayMode,
          throwOnError: true,
        });
        const fragment = fromHtmlIsomorphic(html, { fragment: true }) as Root;
        content = fragment.children as ElementContent[];
      } catch {
        content = [texErrorNode(tex)];
      }

      const wrapper: Element = {
        type: "element",
        tagName: displayMode ? "div" : "span",
        properties: {
          className: ["merlin-math-scroll", displayMode ? "merlin-math-block" : "merlin-math-inline"],
        },
        children: content,
      };

      const index = parent.children.indexOf(scope);
      if (index !== -1) parent.children.splice(index, 1, wrapper);
      return SKIP;
    });
    };
  };
}

/**
 * Marks `.merlin-math-scroll` wrappers that actually overflow as focusable scroll regions,
 * and clears the attributes again when the viewport widens.
 */
export function syncMathScrollRegions(container: HTMLElement) {
  container.querySelectorAll<HTMLElement>(".merlin-math-scroll").forEach((node) => {
    const overflow = node.scrollWidth > node.clientWidth + 1;
    if (overflow) {
      node.setAttribute("tabindex", "0");
      node.setAttribute("role", "region");
      node.setAttribute("aria-label", MATH_SCROLL_LABEL);
    } else {
      node.removeAttribute("tabindex");
      node.removeAttribute("role");
      node.removeAttribute("aria-label");
    }
  });
}
