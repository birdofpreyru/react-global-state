import { expect, test } from 'tstyche';

import {
  type SsrContext,
  useSsrContext,
  withGlobalStateType,
} from '../../../src';

type ContextT = SsrContext<StateT> & { requestId: string };
type StateT = { id: number };

declare const flag: boolean;
declare const optionalFlag: boolean | undefined;

test('A missing context throws by default', () => {
  expect(useSsrContext()).type.toBe<SsrContext<unknown>>();
  expect(useSsrContext<ContextT>()).type.toBe<ContextT>();
  expect(useSsrContext<ContextT>(true)).type.toBe<ContextT>();
  expect(useSsrContext<ContextT>(undefined)).type.toBe<ContextT>();
});

test('The context can be missing when the flag may be false', () => {
  expect(useSsrContext<ContextT>(false)).type.toBe<ContextT | undefined>();
  expect(useSsrContext<ContextT>(flag)).type.toBe<ContextT | undefined>();
  expect(
    useSsrContext<ContextT>(optionalFlag),
  ).type.toBe<ContextT | undefined>();
});

test('A specialized API preserves both return types', () => {
  const api = withGlobalStateType<StateT, ContextT>();
  expect(api.useSsrContext()).type.toBe<ContextT>();
  expect(api.useSsrContext(false)).type.toBe<ContextT | undefined>();
});
