---
title: "Analyzing Cyber Attacks"
date: "2026-12-24"
category: "Cybersecurity"
tags: ["learning", "engineering"]
summary: "Malware is any code that can be used to steal data, bypass access controls, cause harm to or compromise a system."
published: false
linkedinHook: "Malware is any code that can be used to steal data, bypass access controls, cause harm to or compromise a system."
---

Malware is any code that can be used to steal data, bypass access controls, cause harm to or compromise a system.

###  Spyware
 Designed to track and spy on, monitors your online activity and can log every key you press on the keyboard, can capture almost any of your data, including sensitive personal information like ones banking details. It does all the above by modifying you device settings. Often bundles itself with legitimate software or Trojan horses.

### Adware
Designed to automatically deliver adverts to a user, most often on a web browser. Mostly installed via some versions of software. You know it when you see it, its hard to ignore. Mostly adware comes with spyware.

### Backdoor
Used to gain unauthorized access by bypassing the normal auth procedures to access a system. Hackers gain remote access to resources within an application and issue remote system commands. Works in background and its difficult to detect.

### Ransomware
Designed to hold a computer system/ data it contains captive until a payment is made. Sometimes works by encrypting the data so you can not access it. Some can take advantage of specific system vulnerabilities to lock it down. Ransomware is often spread through phishing emails that encourage you to download malicious attachments through software vulnerabilities.

### Scareware
Uses 'scare' tactics tailored to trick one to taking some specific actions. Mainly consists of operating system style windows pop ups that warn of risks that need specific programs for return to normalcy. If you execute the specified program, the system gets infected with malware.

### Rootkit
Designed to modify the operating system, create a backdoor, the attackers use it to access the device remotely. The rootkits take advantage of software vulnerabilities to gain access to resources that should not be normally accessible, privilege escalation, and modify system files.
It can also modify the system forensics and monitoring tools, making them hard to detect.

### Virus
A computer program, that when executed replicates and attaches itself to other executable files, such as a document, it inserts its own code. Most viruses require end-user interaction to initiate activation, they can be written to act on a specific date or time. Viruses can be relatively harmless, or destructive enough to delete and modify data.
Some are programmed to mutate in order to avoid detection. Most are spread by USB drives, optical disks, network share or email.

### Trojan Horse
Malware that carries out malicious ops by masking its true intent. It appears legitimate but, is in fact very dangerous. They exploit user privileges and are most often found in image files, audio files or games. They do not self replicate, but they act as a decoy to sneak malicious software past unsuspecting users.

### Worms
A malware that replicates itself in order to spread from one computer to another. Worms can run by themselves and can spread very quickly over the network. They exploit system vulnerabilities, have a way to propagate themselves and contain malicious code to cause damage to computer systems or networks.

## Symptoms of Malware
- Increased CPU usage, which slows down your device
- Computer freezing or crashing often
- Decreased web browsing speed
- Unexplained problems with your network connection
- modified or deleted files
- Presence of unknown files, programs or desktop icons
- unknown processes running
- Emails being sent without your knowledge / consent.

## Methods of Infiltration
## Social Engineering
Manipulation of people into performing actions or divulging confidential information. Tuning people's willingness to be helpful, but also prey on their weaknesses.

### Pretexting
Attacker calls and individual and lies to them in an attempt to gain access to privileged data.

### Tailgating
This is when an attacker quickly follows an authorized person into a secure physical location.

### Something for something (quid pro quo)
attacker requests personal information from a person in exchange for something, like free gift.

## Denial-of-Service
Attack aimed at interrupting a network service to users, devices or applications. Could be by overwhelming  a network, host or application getting enormous amount of data on a rate that it can not handle.
A data packet flowing between devices over a network can be maliciously formatted so that the receiver nodes are unable to handle it. These packets will bring errors that slow down a device, eventually crashing it.

### Distributed DoS
Similar to DoS but originates from multiple, coordinated sources.
- An attacker builds a network of infected 'zombies' , controlled by a handler system. The Zombie infested host constantly scans and infects more hosts and creates more zombies.
- The handler system is used to make the zombies execute the DDoS attack.

### Botnet
Typically bot take over a host that visits an unsafe website or opening an infected email attachment or infected media file. Botnet is a group of inter connected bots via the internet and can be controlled by individual or group.
The bots can be used to distribute malware, launch DDoS attacks, distribute spam email or execute brute-force password attacks.

### On-Path Attacks
Attacker intercepts or modifies communication between 2 devices, say a web browser and a web server. Tne attacker can collect information or impersonate one of the devices.
It can also be referred to as *Man-in-the-middle* or 'man-in-the-mobile' attack.

### SEO poisoning
Search engine optimization is implemented to enhance the visibility of an website in search engine results. Attackers do use the advantage of popular search terms, use SEO to push malicious sites higher up the ranks of search results. This is called SEO poisoning.

### Wi-fi Password Cracking
An attacker can use social engineering to gain a private wireless network password.  They can also use brute-force attacks, testing possible password combinations to try guess the password. Others can listen in or capture packets sent over the network via network sniffing.

### Password Attacks
Gaining access to username and passwords for use in authentication, since they are the mostl commonly used methods.
- ##### Password Spraying
-Use of commonly used passwords across a large number of accounts.
- ##### Dictionary attacks
-Here a hacker tries every word in a dictionary/ list of commonly used words as passwords in attempt to access a protected account
- ##### Brute-force attack
-The simplest and most common used way to gain access to password protected sites, where an attacker uses all possible combinations of letters, numbers and symbols in the password space until they get it right.

- ##### Rainbow attacks
-Normally passwords are stored as hashed values, a rainbow table is a large dictionary of pre-computed hashes and passwords from which they were  calculated.
-The rainbow attack compares the has of the password with those stored in the table, given that a match is found its matched with a password that is used to create the hash.
- ##### Traffic interception
-Reading communications that are unencrypted by intercepting the communication channels.

#### Advanced persistent threats (APTs)
Its multi-phase, long term, stealthy and advanced operation against a specific target. It is usually well-funded and typically targets organizations or nations for business or business reasons.
Mainly focuses on deploying customized malware on one or more of the target systems and remain undetected.

### Security Vulnerability and Exploits
Security vulnerabilites are any kind of software or hardware defect.
Exploits are programs written to take advantage of known vulnerabilities.
Cyber criminals use expoits against vulnerabilites to carry out attacks. The goals spans around gaining access to a system, the data hosted or specific resources.

#### Hardware Vulnerabilities
Mostly they result from hardware design flaw.
For instance, the RAM that is basically made up of lots of capacitors installed very close to one another,  it was realized that due to this closeness, changes applied to one of the capacitors could influence neighboring capacitors. An exploit called rowhammer was used to repeatedly access a row memory, triggering electrical interference that eventually corrupted the data stored inside the RAM.

#### Meltdown and Spectre
These are side-channel attacks, used to gain information from the implementation of a computer system. An attacker can read all memory from a given system (meltdown), others can read data handled by other applications (Spectre).  Attacks can be run multiple times on a system with little possibillity of crash or error making it able to compromise large amounts of memory data.

### Software Vulnerabilities
Introduced by errors in the operating system or application code.

### Categorizing Software Vulnerabilities
#### Buffer overflow
Buffers are memory areas allocated to an application. The overflow occurs when data is written beyond the limits of the assigned buffer area. Meaning an application can access memory allocated to other processes which may lead to system crash or data compromise.

#### Non-Validated input
Programs often require input data, some of the incoming data my be compromised and have malicious content, this might force the program to behave in unintended way.

#### Race condition
The vulnerability or its source here, occurs when the required ordered or timed events don't occur in the correct order or at the proper time.

#### Weakness in Security practices
Developers should use the already created, tested and verified security techniques and libraries to avoid introducing new vulnerabilites.

#### Access Control Problems
Its the process of controlling who does what, ranges from managing physical access to equipment to dictating who has access to a resource such as files, what they can do with it. Many vulnerabilities are created by improper use of access controls.
Many security practices can be overcomed if an attacker has no physical access to target equipment.

### Software Updates
Updating softwares and applications aims at having them stay current and avoid exploitation or vulnerabilites. Patches and updates are released almost everyday for the applications like the web browsers, mobile apps and servers responsible for them. New vulnerabilites are discovered regularly.

## Cyber Security Landscape

### Cryptocurrency
This is digital money that can be used to buy goods and services, uses strong encryption techniques to secure the online transactions.

Crypto owners keep their digital money in encrypted, virtual 'wallets'. When a transaction takes place, between the two owners of the digital wallets, records are stored in decentralized, electronic ledger or blockchain system. Meaning that the transactions are carried with a degree of anonymity, self-management with no interference form third parties like banks or gov't entities.

Approximately 10 mins, special comps collect data about latest crypto transactions, turning them into mathematical puzzles to maintain confidentiality. The transactions are then verified through a technical and highly complex process known as mining. The step technically revolves around high-end PCs solving the puzzles to authenticate transactions.

Once the transactions are verified, the ledger is updated and electronically copied and disseminated worldwide to anyone belonging to the blockchain network, effectively completing the transaction.

#### Cryptojacking
A vulnerability that hides on users end device, like computer, mobile phone, tablet or server, using that machine's resources to mine cryptocurrencies without users consent or knowledge.
