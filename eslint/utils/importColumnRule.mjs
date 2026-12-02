export const importColumnRule = {
    meta: {
        type: 'layout',
        fixable: 'whitespace',
        schema: [],
    },
    create: context => ({
        ImportDeclaration: node => {
            const specifiers = node.specifiers.filter(specifier => specifier.type === 'ImportSpecifier');

            if (specifiers.length < 3) {
                return;
            }

            specifiers.slice(1).forEach((specifier, index) => {
                const previous = specifiers[index];

                if (previous.loc.end.line === specifier.loc.start.line) {
                    const removedRange = [
                        previous.range[1] + 1,
                        specifier.range[0],
                    ];

                    context.report({
                        node: specifier,
                        message: 'Put each of 3 or more imported names on its own line',
                        fix: fixer => fixer.replaceTextRange(removedRange, '\n    '),
                    });
                }
            });
        },
    }),
};
