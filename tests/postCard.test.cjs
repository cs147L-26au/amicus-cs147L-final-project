const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

function createCard({
  saved = false, savedNote = "", saveResult = true, noteResult = true,
} = {}) {
  const states = [];
  let cursor = 0;
  const alerts = [];
  const calls = [];
  const hooks = {
    useState(initial) {
      const index = cursor++;
      if (!(index in states)) states[index] = initial;
      return [states[index], (value) => {
        states[index] = typeof value === "function" ? value(states[index]) : value;
      }];
    },
    useEffect() {},
  };
  const jsx = (type, props) => ({ type, props: props || {} });
  const modules = {
    react: hooks,
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "Fragment" },
    "react-native": {
      Alert: { alert: (...args) => alerts.push(args) },
      Pressable: "Pressable",
      Text: "Text",
      TextInput: "TextInput",
      View: "View",
      StyleSheet: { create: (styles) => styles },
    },
    "@/constants/theme": {
      colors: {}, radius: {}, spacing: {}, typography: {}, shadows: {},
    },
    "@/components/Icon": { __esModule: true, default: "Icon" },
    "@/lib/communityPosts": { setPostLiked() {} },
    "@/lib/savedPosts": {
      async setPostSaved(id, value) {
        calls.push(["bookmark", id, value]);
        return saveResult;
      },
      async fetchSavedNote() {
        return { note: savedNote, noteUpdatedAt: null };
      },
      async saveNote(id, note) {
        calls.push(["note", id, note]);
        return noteResult;
      },
    },
  };
  const source = fs.readFileSync(require.resolve("../src/components/PostCard.tsx"), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    require(name) {
      if (!(name in modules)) throw new Error(`Unexpected import: ${name}`);
      return modules[name];
    },
  });
  const post = {
    id: "1", saved, likes: 0, timestamp: new Date(), authorName: "User",
    content: "Post", comments: 0, topic: "Other",
  };
  const render = () => {
    cursor = 0;
    return exports.default({ post });
  };
  return { render, alerts, calls };
}

function find(node, predicate) {
  if (!node || typeof node !== "object") return undefined;
  if (predicate(node)) return node;
  const children = node.props?.children;
  for (const child of Array.isArray(children) ? children : [children]) {
    const result = find(child, predicate);
    if (result) return result;
  }
}

function byLabel(tree, label) {
  return find(tree, (node) => node.props.accessibilityLabel === label);
}

function buttonByText(tree, label) {
  return find(tree, (node) =>
    node.type === "Pressable" && node.props.children?.props?.children === label,
  );
}

const settle = () => new Promise((resolve) => setImmediate(resolve));

test("bookmarking shows the note box without opening the keyboard; tapping it saves the written note", async () => {
  const card = createCard();
  byLabel(card.render(), "Save post").props.onPress({ stopPropagation() {} });
  await settle();
  // Saving alone shows "tap to add" instead of the text field, so no keyboard pops up.
  assert.equal(byLabel(card.render(), "Note to self"), undefined);
  byLabel(card.render(), "Add or edit note to self").props.onPress();
  await settle();
  const input = byLabel(card.render(), "Note to self");
  assert.ok(input);
  input.props.onChangeText("Remember this");
  buttonByText(card.render(), "Save note").props.onPress();
  await settle();
  assert.deepEqual(card.calls, [
    ["bookmark", "1", true],
    ["note", "1", "Remember this"],
  ]);
  assert.ok(byLabel(card.render(), "Edit note to self"));
});

test("an existing saved note is loaded before editing", async () => {
  const card = createCard({ saved: true, savedNote: "Earlier note" });
  byLabel(card.render(), "Add or edit note to self").props.onPress();
  await settle();
  assert.equal(byLabel(card.render(), "Note to self").props.value, "Earlier note");
});

test("a failed bookmark shows an error instead of opening the editor", async () => {
  const card = createCard({ saveResult: false });
  byLabel(card.render(), "Save post").props.onPress({ stopPropagation() {} });
  await settle();
  assert.equal(card.alerts[0][0], "Couldn't save post");
  assert.equal(byLabel(card.render(), "Note to self"), undefined);
});

test("a failed note save keeps the draft available for retry", async () => {
  const card = createCard({ saved: true, noteResult: false });
  byLabel(card.render(), "Add or edit note to self").props.onPress();
  await settle();
  byLabel(card.render(), "Note to self").props.onChangeText("Keep this draft");
  buttonByText(card.render(), "Save note").props.onPress();
  await settle();
  assert.equal(card.alerts[0][0], "Couldn't save your note");
  assert.equal(byLabel(card.render(), "Note to self").props.value, "Keep this draft");
});

test("unsaving a post with no note removes it right away, with no warning", async () => {
  const card = createCard({ saved: true, savedNote: "" });
  byLabel(card.render(), "Remove post").props.onPress({ stopPropagation() {} });
  await settle();
  assert.equal(card.alerts.length, 0);
  assert.deepEqual(card.calls, [["bookmark", "1", false]]);
  assert.ok(byLabel(card.render(), "Save post"));
});

test("unsaving a post with a note warns first that the note will be deleted", async () => {
  const card = createCard({ saved: true, savedNote: "Earlier note" });
  byLabel(card.render(), "Remove post").props.onPress({ stopPropagation() {} });
  await settle();
  assert.equal(card.alerts[0][0], "Remove from saved?");
  assert.deepEqual(card.calls, []); // nothing removed until they confirm
});
