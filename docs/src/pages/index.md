# React Global State

[![Latest NPM Release](https://img.shields.io/npm/v/@dr.pogodin/react-global-state.svg)](https://www.npmjs.com/package/@dr.pogodin/react-global-state)
[![NPM monthly downloads](https://img.shields.io/npm/dm/@dr.pogodin/react-global-state)](https://www.npmjs.com/package/@dr.pogodin/react-global-state)
[![CircleCI](https://dl.circleci.com/status-badge/img/gh/birdofpreyru/react-global-state/tree/master.svg?style=shield)](https://app.circleci.com/pipelines/github/birdofpreyru/react-global-state)
[![GitHub Repo stars](https://img.shields.io/github/stars/birdofpreyru/react-global-state?style=social)](https://github.com/birdofpreyru/react-global-state)

**React Global State** is a state of the art library for the global state and
asynchronous data management in [React] applications, powered by [hooks] and
[Context API]. It is simple, efficient, and features a full server-side
rendering (SSR) support.

[![Sponsor via GitHub](https://raw.githubusercontent.com/birdofpreyru/react-global-state/master/.README/sponsor-github.svg)](https://github.com/sponsors/birdofpreyru)
&zwnj; &zwnj; &zwnj;
[![Contribute via Stripe](https://raw.githubusercontent.com/birdofpreyru/react-global-state/master/.README/contribute-stripe.svg)](https://dr.pogodin.studio/__api__/pay/react-global-state-financial-contribution)

### [Contributors](https://github.com/birdofpreyru/react-global-state/graphs/contributors)
[![Avatar](https://avatars.githubusercontent.com/u/105554941?v=4&s=36)](https://github.com/lixiang-coder)
[![Avatar](https://avatars.githubusercontent.com/u/20144632?v=4&s=36)](https://github.com/birdofpreyru)

## Motivation

The motivation and vision behind this project is to bring to the table all
useful features of [Redux], without related development overheads, like
the amount of necessary boilerplate code, and the efforts needed to design
and maintain actions and reducers.

With this library, the introduction of a datum (data piece), shared across
different application components is as easy as using the local React state:

```jsx title="Global state access &mdash; Simple example in plain JavaScript."
function SampleReactComponent() {
  const [data, setData] = useGlobalState('data.storage.path', initialValue);

  // The `data` value can be updated by calling `setData(newData)` anywhere
  // inside the component code, including inside hooks like `useEffect(..)`
  // or some event handlers.

  return /* Some JSX markup. */;
}
```

When used with TypeScript, this library allows to specify the exact shape of
the global state, and it is able to statically evaluate the type of value at
the given global state path, if the path has a _string literal type_. When
the given path cannot be evaluated, or does not correspond to a valid path
within the defined global state, the library forbids to access it (_via_
a compile-time error), but it allows to override it by explicitly enforcing
the type of value at the given path (at the runtime, the library simply
creates new paths within the global state, if necessary).

```ts title="Global state access &mdash; TypeScript example."
import { type ForceT, withGlobalStateType } from '@dr.pogodin/react-global-state';

// Example state shape.
type StateT = { some: { path: string }};

// This call returns a set of React components and hooks "locked-in" into
// the same, specified global state shape.
const { useGlobalState } = withGlobalStateType<StateT>();

function SampleReactComponent() {
  // Here TypeScript will automatically resolve "string" as the correct type of
  // `dataA` value and `setDataA` argument (`setDataA` will also accept a correct
  // state update function).
  const [dataA, setDataA] = useGlobalState('some.path');

  // This will report a TypeScript error: "unknown.path" is not a correct path
  // inside our `StateT`, and thus our library, by default, rejects to write/read
  // it, although for its runtime implementation it is a legit operation:
  // in the first call to an unknown path, the given initial value,
  // 123, will be written to that state path, then any hook related to that
  // path will work as usual. This default TS behavior is on purpose, to make
  // its clear that TS does not know given path (the type of value on that path),
  // and thus the user must force it, if he is sure about it.
  const dataB = useGlobalState('unknown.path', 123)[0];

  // This variant forces "number" value type on that unknown path.
  const dataC = useGlobalState<ForceT, number>('unknown.path', 123)[0];

  return /* Some JSX markup. */;
}
```

Relying on async data, _i.e._ loading into the global state data from
a 3-rd party API, is similarly easy:

```jsx title="Async data use &mdash; Simple example in plain JavaScript."
async function loader() {

  // Some async operation to get data, like a call to a 3-rd party API.

  return data;
}

function SampleReactComponent() {
  const { data, loading, timestamp } = useAsyncData('data.envelope.path', loader);

  // `data` holds the data loaded into the global state, if they are fresh enough;
  // `loading` signals that data loading (or silent re-loading) is in-progress;
  // `timestamp` is the timestamp of currently loaded `data`.

  return /* Some JSX markup. */
}
```
&uArr; _Behind the scene, the library takes care about updating the component
when the data loading starts and ends, also about the timestamps, automatic
re-loading, and garbage collection of aged data; note &mdash; if several components
with useAsyncData() hook for the same path are rendered at the same time,
the library will fire the loader() just once, store obtained data into the global
state, and thus make them available for all components depending on them._

Here is a brief exampe of async data loading with TypeScript:

```ts title="Async data use &mdash; TypeScript example."
import {
  type AsyncDataEnvelopeT,
  type ForceT,
  withGlobalStateType,
} from '@dr.pogodin/react-global-state';

// `AsyncDataEnvelopeT<DataT>` type describes a state segment with stores
// data of given type `DataT`, managed by `useAsyncData()` hook(s).
type StateT = { some: { path: AsyncDataEnvelopeT<string> }};

// This call returns a set of React components and hooks "locked-in" into
// the same, specified global state shape.
const { useAsyncData } = withGlobalStateType<StateT>();

async function loader(): string {
  //-------------------------------------------------------------------
  // Some async operation to get data, like a call to a 3-rd party API.
  //-------------------------------------------------------------------
  return 'retrieved async data, a string in this example';
}

async function numberLoader(): number {
  //-------------------------------------------------------------------
  // Some async operation to get data, like a call to a 3-rd party API.
  //-------------------------------------------------------------------
  return 123;
}

function SampleReactComponent() {
  // This works, and automatically deduces the correct `data` type as `string`.
  const { data, loading, timestamp } = useAsyncData('some.path', loader);

  // This gives TS error, as it able to evaluate the correct type of data
  // in the envelope at "some.path" is "string", not a "number" returned by
  // `numberLoader()`.
  const { data, loading, timestamp } = useAsyncData('some.path', numberLoader);

  // We can force a number, though, if we are sure about it.
  const { data, loading, timer } = useAsyncData<ForceT, number>('some.path', numberLoader);

  return /* Some JSX markup. */
}
```

Related closely to async data is the server-side rendering (SSR). This library
takes it into account, and provides a flexible way to implement SSR with loading
of some, or all async data at the server side &mdash; see [Advanced SSR Setup].

## Further Reading
- [Getting Started](/docs/tutorials/getting-started)
- (**Outdated**) [Blog Article](https://dr.pogodin.studio/dev-blog/the-global-state-in-react-designed-right)
  &zwnj; &mdash; _written in 2020 it covers the original motivation and features,
  but not the&nbsp;TypeScript flavour of the library._

## Frequently Asked Questions {/* #faq */}

- _Does React Global State library avoid unnecessary component re-renders when values updated in the global state are irrelevant to those components?_

  Yes, it does avoid unnecessary re-renders of the component tree. A component
  relying on `some.path` in the global state is re-rendered only when the value
  at this path, or its sub-path has changed; _i.e._ it will be re-rendered if
  the value at `some.path` has changed, and it will be re-rendered if the value
  at `some.path.sub.path` has changed.

- _How would you describe your use case compared to another React global state library, e.g. [Valtio](https://www.npmjs.com/package/valtio)?_

  1.  React Global State is designed to follow the standard React API as close
      as possible. _E.g._ if some component relies on the local state:
      ```jsx
      const [value, setValue] = useState(initialState);
      ```
      to move that value to the global state (or _vice versa_) one only needs to
      replace the hook with
      ```jsx
      const [value, setValue] = useGlobalState(path, initialState);
      ```
      The [useGlobalState()] hook takes care to follow all edge cases of the
      standard [useState()]: `setValue` setter identity is stable (does not
      change on re-renders), functional updates and lazy initial state are
      supported.

      Other libraries tend to re-invent the wheel, introducing their own APIs,
      which (i) should be learned and understood; (ii) do complicate migration
      of components between the local and global state, should it be needed in
      a course of app development / prototyping.

  2.  When it comes to async data in the global state other libraries tend to
      offer only a very basic supported, often relying on experimental or internal
      React mechanics.

      React Global State, [useAsyncData()] and [useAsyncCollection()] hooks in
      particular, implements async data fetching and management features: when
      multiple components use these hooks to load async data to the same global
      state path the library takes care to do the actual loading just once, and
      then keep the data without reloading until their age reaches (configurable)
      max age. There is an automated garbage collection of expired, non-used
      async data from the global state; there is server-side rendering (SSR)
      support, with suggested high-level setup taking care that all async data
      loaded using [useAsyncData()] and [useAsyncCollection()] hooks will be
      automatically loaded and used in server-side renders (still allowing to
      opt-out of that for individual hooks, and timeout server-side fetching of
      data that take too long to arrive, in which case the library will fetch
      such data client-side). It does not rely on experimental React APIs to
      achieve its functionality, it only uses current public APIs.

      For me the support of async data fetching into the global state and their
      further management with out-of-the-box SSR support was the primary
      motivation to create React Global State. There are many other global state
      React libraries, but I was not able to find any that would cover the async
      data handling with that ease I believed was possible. The secondary
      motivation was that existing global state libraries either had
      the shortcoming of unnecessary component re-renders when data irrelevant
      to them where updated in the global state, or introduced their
      own APIs, where following the standard React APIs for local state looks
      to me a way more convenient approach.

- _Is React Global State library production ready (considering the current version number 0.y.z)?_

  Yes. I personally use it in production for all my commercial and personal
  React projects for over an year. I just don't feel like to call it v1 until
  a reasonable adoption by 3rd party developers, and any API improvements that
  may come out of community experience.

[Advanced SSR Setup]: /docs/tutorials/getting-started#advanced-ssr-setup
[Context API]: https://react.dev/learn/passing-data-deeply-with-context
[Hooks]: https://react.dev/reference/react/hooks
[React]: https://react.dev
[Redux]: https://redux.js.org
[useAsyncCollection()]: /docs/api/hooks/useasynccollection
[useAsyncData()]: /docs/api/hooks/useasyncdata
[useGlobalState()]: /docs/api/hooks/useglobalstate
[useState()]: https://react.dev/reference/react/useState
