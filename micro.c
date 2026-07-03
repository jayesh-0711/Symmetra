#include <stdio.h>
#include <stdbool.h>
#include <string.h>
#include <ctype.h>

// Function to convert a number from any base to decimal
long long convertToDecimal(char numStr[], int base) {
    long long decimalValue = 0;
    int len = strlen(numStr);

    for (int i = 0; i < len; i++) {
        char ch = toupper(numStr[i]);
        int value;

        if (ch >= '0' && ch <= '9') {
            value = ch - '0'; 
        } else if (ch >= 'A' && ch <= 'F') {
            value = ch - 'A' + 10; 
        } else {
            printf("Invalid character for base-%d: %c\n", base, ch);
            return -1; 
        }

        if (value >= base) {
            printf("Invalid digit '%c' for base-%d.\n", ch, base);
            return -1; 
        }

        decimalValue = decimalValue * base + value; 
    }

    return decimalValue;
}

// Function to convert a decimal number to any base
void convertFromDecimal(long long num, int base, char result[]) {
    int index = 0;

    if (num == 0) {
        result[index++] = '0'; 
    } else {
        while (num > 0) {
            int remainder = num % base;
            if (remainder < 10) {
                result[index++] = remainder + '0'; 
            } else {
                result[index++] = remainder - 10 + 'A'; 
            }
            num /= base;
        }
    }

    result[index] = '\0'; 


    for (int i = 0; i < index / 2; i++) {
        char temp = result[i];
        result[i] = result[index - i - 1];
        result[index - i - 1] = temp;
    }
}

// Function to check if a string is a palindrome
bool isPalindrome(char str[]) {
    int start = 0;
    int end = strlen(str) - 1;

    while (start < end) {
        if (str[start] != str[end]) {
            return false; 
        }
        start++;
        end--;
    }
    return true;
}
// Menu Driven Program
int main(){
    char numStr[100], result[100];
    int inputBase, outputBase;
    long long decimalValue;

    
    printf("Enter the number: ");
    scanf("%s", numStr);

    printf("Enter the base of the input number (2, 8, 10, 16): ");
    scanf("%d", &inputBase);

   
    if (inputBase != 2 && inputBase != 8 && inputBase != 10 && inputBase != 16) {
        printf("Invalid base! Please enter 2, 8, 10, or 16.\n");
        return 1;
    }

   
    decimalValue = convertToDecimal(numStr, inputBase);
    if (decimalValue == -1) return 1; 

    printf("Decimal equivalent: %lld\n", decimalValue);

    
    printf("Enter the base to convert to (2, 8, 10, 16): ");
    scanf("%d", &outputBase);

    
    if (outputBase != 2 && outputBase != 8 && outputBase != 10 && outputBase != 16) {
        printf("Invalid base! Please enter 2, 8, 10, or 16.\n");
        return 1;
    }

    convertFromDecimal(decimalValue, outputBase, result);
    printf("Converted number: %s (base-%d)\n", result, outputBase);

   
    if (isPalindrome(numStr)) {
        printf("%s is a palindrome in base-%d.\n", numStr, inputBase);
    } else {
        printf("%s is not a palindrome in base-%d.\n", numStr, inputBase);
    }

   
    if (isPalindrome(result)) {
        printf("%s is a palindrome in base-%d.\n", result, outputBase);
    } else {
        printf("%s is not a palindrome in base-%d.\n", result, outputBase);
    }

    return 0;
}

