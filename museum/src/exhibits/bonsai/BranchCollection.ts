import type {Collection, Key, Node} from 'react-stately';
import type {Branch} from './branches';

/**
 * The branches that are showing, in the order the arrow keys go through them. Unlike the one that
 * `useTreeState` builds, it knows each branch's siblings, which is how a screen reader can say
 * “2 of 3”.
 */
export class BranchCollection implements Collection<Node<Branch>> {
  #nodes = new Map<Key, Node<Branch>>();
  #showing: Key[] = [];
  #top: Node<Branch>[];

  constructor(branches: Branch[], expandedKeys: Set<Key>) {
    let add = (siblings: Branch[], level: number, parentKey: Key | null, isShowing: boolean): Node<Branch>[] =>
      siblings.map((branch, index) => {
        let node: Node<Branch> = {
          type: 'item',
          key: branch.id,
          value: branch,
          level,
          index,
          parentKey,
          prevKey: siblings[index - 1]?.id ?? null,
          nextKey: siblings[index + 1]?.id ?? null,
          textValue: branch.label,
          rendered: branch.label,
          hasChildNodes: Boolean(branch.branches?.length),
          childNodes: [],
          props: {}
        };
        this.#nodes.set(node.key, node);
        if (isShowing) this.#showing.push(node.key);
        node.childNodes = add(branch.branches ?? [], level + 1, node.key, isShowing && expandedKeys.has(node.key));
        return node;
      });
    this.#top = add(branches, 0, null, true);
  }

  get size() {
    return this.#showing.length;
  }

  [Symbol.iterator]() {
    return this.#top[Symbol.iterator]();
  }

  getKeys() {
    return this.#showing[Symbol.iterator]();
  }

  getItem(key: Key) {
    return this.#showing.includes(key) ? this.#nodes.get(key)! : null;
  }

  getChildren(key: Key) {
    return this.#nodes.get(key)?.childNodes ?? [];
  }

  at(index: number) {
    return this.getItem(this.#showing[index]);
  }

  getKeyBefore(key: Key) {
    return this.#showing[this.#showing.indexOf(key) - 1] ?? null;
  }

  getKeyAfter(key: Key) {
    let index = this.#showing.indexOf(key);
    return index === -1 ? null : this.#showing[index + 1] ?? null;
  }

  getFirstKey() {
    return this.#showing[0] ?? null;
  }

  getLastKey() {
    return this.#showing.at(-1) ?? null;
  }
}
