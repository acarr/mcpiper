# Contributing to mcpiper

Thank you for your interest in contributing to mcpiper! This document provides guidelines for contributing to the project.

## Development Setup

1. **Fork and clone the repository**

```bash
git clone https://github.com/yourusername/mcpiper.git
cd mcpiper
```

2. **Install dependencies**

```bash
npm install
```

3. **Build the project**

```bash
npm run build
```

4. **Run tests**

```bash
npm test
```

## Development Workflow

1. Create a new branch for your feature or bugfix:

```bash
git checkout -b feature/your-feature-name
```

2. Make your changes and ensure tests pass:

```bash
npm test
npm run lint
```

3. Commit your changes with a clear commit message:

```bash
git commit -m "feat: add new feature"
```

We follow [Conventional Commits](https://www.conventionalcommits.org/):
- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `test:` - Test additions or changes
- `refactor:` - Code refactoring
- `chore:` - Maintenance tasks

4. Push to your fork and create a pull request:

```bash
git push origin feature/your-feature-name
```

## Code Style

- We use ESLint and Prettier for code formatting
- Run `npm run lint:fix` to automatically fix linting issues
- Run `npm run format` to format code with Prettier

## Testing

- Write tests for new features and bug fixes
- Ensure all tests pass before submitting a PR
- Aim for >80% code coverage

## Adding New Client Adapters

To add support for a new MCP client:

1. Create a new adapter class in `src/adapters/` extending `BaseAdapter`
2. Implement all required methods:
   - `detect()` - Detect if the client is installed
   - `install()` - Install an MCP server
   - `uninstall()` - Uninstall an MCP server
   - `list()` - List installed servers
   - `getConfigPath()` - Get the config file path

3. Register the adapter in `AdapterRegistry.ts`
4. Add tests for the new adapter
5. Update documentation

## Documentation

- Update README.md if adding new features
- Add JSDoc comments to new functions and classes
- Update CHANGELOG.md following Keep a Changelog format

## Pull Request Process

1. Ensure your PR description clearly describes the problem and solution
2. Include any relevant issue numbers
3. Update documentation as needed
4. Ensure all tests pass and code is properly formatted
5. Request review from maintainers

## Questions?

Feel free to open an issue for any questions or concerns.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
