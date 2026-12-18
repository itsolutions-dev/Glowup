import { findNode, walk, type LayoutDocument } from "../core/document";
import { detachLibraryNode } from "../core/operations";

const doc: LayoutDocument = {
  format: "glowup-layout",
  version: 2,
  name: "t",
  grid: { columns: 12, rowHeight: 48, gap: 16 },
  items: [
    {
      id: "n1",
      type: "Typography",
      props: {},
      text: "Sopra",
      layout: { x: 0, y: 0, w: 4, h: 1 },
    },
    {
      id: "n2",
      type: "Library",
      props: { ref: 7 },
      layout: { x: 4, y: 2, w: 6, h: 3 },
    },
  ],
};

const content = {
  id: "n1",
  type: "Paper",
  props: {},
  layout: { x: 0, y: 0, w: 2, h: 2 },
  children: [{ id: "n2", type: "Typography", props: {}, text: "Dentro" }],
};

describe("detachLibraryNode", () => {
  it("replaces the Library node with the content, new ids, same layout", () => {
    const out = detachLibraryNode(doc, "n2", content);
    expect(findNode(out, "n2")).toBeNull();
    const ids = walk(out).map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    const paper = out.items[1];
    expect(paper.type).toBe("Paper");
    expect(paper.layout).toEqual({ x: 4, y: 2, w: 6, h: 3 });
    expect(paper.id).not.toBe("n1");
    expect(paper.children?.[0].text).toBe("Dentro");
    expect(paper.children?.[0].id).not.toBe(paper.id);
    expect(out.items[0]).toBe(doc.items[0]);
  });

  it("refuses a node that is not a Library node", () => {
    expect(detachLibraryNode(doc, "n1", content)).toBe(doc);
    expect(detachLibraryNode(doc, "zz", content)).toBe(doc);
  });
});
