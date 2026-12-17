import ReactTestRenderer from 'react-test-renderer';
import { SettingLanguageRow } from '../../components/settings/SettingLanguageRow';
import { SettingThemeRow } from '../../components/settings/SettingThemeRow';
import { APP_VERSION, APP_VERSION_LABEL } from '../../constants/appVersion';
import { renderWithProviders } from '../testUtils';

jest.useFakeTimers();

describe('Settings pickers', () => {
  it('opens the theme sheet and picks dark', async () => {
    const onChange = jest.fn();
    const tree = await renderWithProviders(<SettingThemeRow value="light" onChange={onChange} />);

    expect(tree.root.findAllByProps({ testID: 'theme-option-dark' })).toHaveLength(0);

    await ReactTestRenderer.act(() => {
      tree.root.findByProps({ testID: 'settings-theme-row' }).props.onPress();
    });
    await ReactTestRenderer.act(() => {
      tree.root.findByProps({ testID: 'theme-option-dark' }).props.onPress();
    });

    expect(onChange).toHaveBeenCalledWith('dark');
  });

  it('opens the language sheet; unavailable language is disabled', async () => {
    const onChange = jest.fn();
    const tree = await renderWithProviders(<SettingLanguageRow value="uk" onChange={onChange} />);

    await ReactTestRenderer.act(() => {
      tree.root.findByProps({ testID: 'settings-language-row' }).props.onPress();
    });

    const en = tree.root.findByProps({ testID: 'language-option-en' });
    expect(en.props.disabled).toBe(true);
    expect(tree.root.findByProps({ testID: 'language-option-uk' }).props.accessibilityState.checked).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('reads version and build from the native build', () => {
    expect(APP_VERSION).toBe('1.3.6');
    expect(APP_VERSION_LABEL).toBe('1.3.6 (10)');
  });
});
