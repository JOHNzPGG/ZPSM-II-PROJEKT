# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

# Testy projektu

## 1. Pokrycie kodu testami

| Plik / moduł | % Stmts | % Branch | % Funcs | % Lines | Niepokryte linie |
|---|---:|---:|---:|---:|---|
| `constants/mockComponents.ts` | 100 | 100 | 100 | 100 | — |
| `constants/storageKeys.ts` | 100 | 100 | 100 | 100 | — |
| `services/storageService.ts` | 90.9 | 69.23 | 100 | 95.08 | 46, 89, 123 |
| `services/componentDatabase.ts` | 89.23 | 71.87 | 80 | 93.22 | 51, 99, 127–128 |
| `services/comparisonService.ts` | 85 | 68.75 | 100 | 96.55 | 74 |
| `services/compatibilityService.ts` | 87.17 | 57.77 | 100 | 89.18 | 96, 99, 102, 105 |
| `services/upgradeService.ts` | 62.65 | 50 | 70.58 | 70.76 | 74–91, 127, 132, 145, 158–170 |
| **Razem** | **81.78** | **59.81** | **88.13** | **87.93** | — |

## 2. Scenariusze testów manualnych (Given / When / Then)

| ID | Obszar / moduł | Given (stan początkowy) | When (akcja użytkownika) | Then (oczekiwany rezultat) |
|---|---|---|---|---|
| TC-M01 | Ekran startowy / sesja | Aplikacja uruchamia się bez zapisanego aktywnego użytkownika | Użytkownik otwiera aplikację | Wyświetlany jest ekran konfiguracji profilu (setup) |
| TC-M02 | Walidacja nicku | Użytkownik znajduje się na ekranie setup | Wpisuje `ab` lub same spacje i zatwierdza | Blokada zapisu i czytelny komunikat walidacyjny |
| TC-M03 | Tworzenie zestawu | Użytkownik jest zalogowany i ma 0 zapisanych zestawów | Klika „Nowy zestaw”, podaje nazwę i potwierdza | Zestaw pojawia się na liście i otwiera się konfigurator |
| TC-M04 | Limit zestawów | Użytkownik ma już maksymalną liczbę zestawów (`MAX_BUILDS`) | Próbuje utworzyć kolejny zestaw | Pojawia się alert o przekroczeniu limitu, bez dopisania zestawu |
| TC-M05 | Przypisanie podzespołu | Konfigurator aktywnego zestawu jest otwarty | Wybiera CPU lub GPU w odpowiednim slocie | Slot pokazuje wybrany komponent, a suma cen rośnie |
| TC-M06 | Weryfikacja zgodności | W zestawie są min. 2 komponenty (np. niezgodny socket CPU i płyty) | Klika sprawdzenie kompatybilności | Otwiera się modal z wynikiem i wskazaniem konfliktu |
| TC-M07 | Usuwanie zestawu | Na liście widnieje zapisany zestaw | Klika ikonę kosza i potwierdza usunięcie | Zestaw znika z listy i po restarcie aplikacji nadal go nie ma |
| TC-M08 | Porównywarka podzespołów | Użytkownik otwiera ekran porównywarki | Wybiera dwa komponenty tej samej kategorii | Tabela zestawia parametry oraz podświetla lepsze wartości |
| TC-M09 | Tryb offline bazy | Brak połączenia z siecią, urządzenie ma lub nie ma cache | Użytkownik uruchamia aplikację / odświeża bazę | Aplikacja nie zawiesza się i korzysta z cache lub `MOCK_COMPONENTS` |
| TC-M10 | Nawigacja i gest wstecz | Użytkownik edytuje zestaw w konfiguratorze | Używa przycisku wstecz lub gestu cofania | Wyświetla się potwierdzenie/obsługa powrotu bez utraty zapisanych slotów |