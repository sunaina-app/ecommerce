export function generateVariants(
    attributes: {
        name: string;
        values: { value: string }[];
    }[]
): Record<string, string>[] {

    let combinations: Record<string, string>[] = [{}];

    for (const attribute of attributes) {

        const newCombinations: Record<string, string>[] = [];

        for (const combination of combinations) {

            for (const item of attribute.values) {

                newCombinations.push({
                    ...combination,
                    [attribute.name]: item.value
                });

            }
        }

        combinations = newCombinations;
    }

    return combinations;
}